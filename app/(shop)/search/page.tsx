import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { Listing, ListingSkeleton } from "@/components/catalog/category-view";

// Search results are never indexed: they are unbounded URLs, and the category pages are the canonical listings.
export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "All products", href: "/search" }]} />
      <header className="on-dark relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2a2018] via-[#15110e] to-[#0c0a09] px-6 py-8 sm:px-10 sm:py-10">
        <span aria-hidden="true" className="absolute -right-10 -top-16 size-64 rounded-full bg-gold/15 blur-3xl" />
        <p className="relative text-xs font-medium uppercase tracking-[0.28em] text-gold">The full collection</p>
        <h1 className="relative mt-2 text-4xl sm:text-5xl">Premium drinks, <span className="text-shine">premium life.</span></h1>
        <p className="relative mt-3 max-w-xl text-pretty leading-relaxed text-ink/75">Explore our curated collection of the world&apos;s finest brands.</p>
      </header>
      <Suspense fallback={<ListingSkeleton />}>
        <Listing basePath="/search" searchParams={searchParams} searchLabel="Search all products" />
      </Suspense>
    </div>
  );
}
