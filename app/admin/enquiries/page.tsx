import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/admin/enquiry-form";
import { PageHeader, panel } from "@/components/admin/page-header";
import { adminGet, requireStaff } from "@/lib/api/admin";
import type { AdminEnquiry } from "@/lib/api/types";
import { telHref, whatsappHref } from "@/lib/contact";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Bulk enquiries" };

const STATUSES = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["closed", "Closed"],
] as const;

export default async function AdminEnquiries({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireStaff("/admin/enquiries", "orders.manage", "customers.manage");
  const query = await searchParams;
  const status = STATUSES.some(([s]) => s === query.status) ? (query.status as string) : "new";
  const page = Math.max(1, Number(query.page) || 1);
  const { data } = await adminGet<{ data: AdminEnquiry[]; meta: { total: number; last_page: number } }>("/enquiries", { status, page });
  if (!data) return <p role="alert">Enquiries could not be loaded.</p>;

  return (
    <>
      <PageHeader title="Bulk enquiries" subtitle="Requests for a quote from the Bulk orders page. New ones are emailed to the business address in Settings." />
      <nav aria-label="Enquiry progress" className="mb-5 flex gap-2">
        {STATUSES.map(([value, label]) => (
          <Link key={value} href={`/admin/enquiries?status=${value}`} aria-current={status === value ? "page" : undefined} className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-medium ${status === value ? "bg-burgundy text-ivory" : "border border-stone-300 bg-white hover:bg-stone-50"}`}>
            {label}
          </Link>
        ))}
      </nav>
      {data.data.length === 0 ? (
        <p className={`${panel} p-8 text-center text-muted`}>Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {data.data.map((e) => (
            <li key={e.id} className={`${panel} space-y-3 p-4`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">{e.name} · {e.event_type}</p>
                <p className="text-xs text-muted">Sent {formatDate(e.created_at)}</p>
              </div>
              <p className="text-sm text-muted">
                {[e.event_date ? `Needed ${formatDate(e.event_date)}` : "No date given", e.guests ? `${e.guests} guests` : null, [e.city, e.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
              </p>
              <p className="whitespace-pre-line break-words text-sm leading-relaxed">{e.details}</p>
              <p className="flex flex-wrap gap-4 text-sm">
                <a href={telHref(e.phone)} className="font-medium underline underline-offset-4">Call {e.phone}</a>
                <a href={whatsappHref(e.phone)} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">WhatsApp</a>
                {e.email && <a href={`mailto:${e.email}`} className="underline underline-offset-4">{e.email}</a>}
              </p>
              <EnquiryForm enquiry={e} />
            </li>
          ))}
        </ul>
      )}
      {data.meta.last_page > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center gap-4 text-sm">
          {page > 1 && <Link href={`/admin/enquiries?status=${status}&page=${page - 1}`} className="underline underline-offset-4">Newer</Link>}
          <span className="text-muted">Page {page} of {data.meta.last_page}</span>
          {page < data.meta.last_page && <Link href={`/admin/enquiries?status=${status}&page=${page + 1}`} className="underline underline-offset-4">Older</Link>}
        </nav>
      )}
    </>
  );
}

// Per-person data behind a sign-in: a blocking route by design (no prerendered shell).
export const instant = false;
