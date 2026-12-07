import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountNav } from "@/components/account/account-nav";
import { AccountProfile } from "@/components/account/account-profile";

// Personal pages: never indexed, and the service worker never saves them (see sw/policy.js).
export const metadata: Metadata = { title: { default: "My account", template: "%s | My account" }, robots: { index: false, follow: false } };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="mx-auto w-full max-w-6xl gap-8 px-4 py-8 lg:grid lg:grid-cols-[16rem_1fr] lg:items-start">
      <h1 className="sr-only">My account</h1>
      <aside className="on-dark space-y-4 rounded-2xl bg-[#14110e] p-4 lg:sticky lg:top-40 lg:p-5">
        <Suspense fallback={<div className="h-14 lg:h-32" aria-hidden="true" />}>
          <AccountProfile />
        </Suspense>
        {/* usePathname() is resolved at request time, so the nav streams in; the placeholder holds its height. */}
        <Suspense fallback={<div className="h-11 lg:h-48" aria-hidden="true" />}>
          <AccountNav />
        </Suspense>
      </aside>
      <div className="mt-6 min-w-0 lg:mt-0">
        <Suspense fallback={<p role="status" className="py-16 text-center text-muted">Loading…</p>}>{children}</Suspense>
      </div>
    </div>
  );
}
