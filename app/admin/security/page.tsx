import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader, panel } from "@/components/admin/page-header";
import { TwoFactorPanel } from "@/components/admin/two-factor-panel";
import { adminGet, getStaffUser } from "@/lib/api/admin";

export const metadata: Metadata = { title: "Sign-in security" };

export default async function AdminSecurity() {
  // Every staff member has this page, whatever their role, so it asks for no particular permission.
  const me = await getStaffUser();
  if (!me) redirect("/staff/login?next=%2Fadmin%2Fsecurity");
  if (!me.is_staff) notFound();
  const status = await adminGet<{ data: { enabled: boolean; required: boolean; recovery_codes_remaining: number } }>("/two-factor");
  if (!status.data) return <p role="alert">Your sign-in settings could not be loaded.</p>;

  return (
    <>
      <PageHeader title="Sign-in security" subtitle="Two-step sign-in asks for a code from your phone as well as your password." />
      {me.two_factor_setup_required && (
        <p role="status" className="mb-4 rounded-lg border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950">
          Set this up to carry on. The rest of the admin stays locked until you do.
        </p>
      )}
      <section className={`${panel} p-5`} aria-labelledby="two-step-h">
        <h2 id="two-step-h" className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Two-step sign-in</h2>
        <TwoFactorPanel enabled={status.data.data.enabled} required={status.data.data.required} recoveryCodesRemaining={status.data.data.recovery_codes_remaining} />
      </section>
    </>
  );
}

// Per-person data behind a sign-in: a blocking route by design (no prerendered shell).
export const instant = false;
