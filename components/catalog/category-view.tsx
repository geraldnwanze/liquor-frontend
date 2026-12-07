import Link from "next/link";
import { Suspense } from "react";
import { getFacets, getProducts } from "@/lib/api/catalog";
import type { Category } from "@/lib/api/types";
import { parseListingParams } from "@/lib/listing-params";
import { absoluteUrl } from "@/lib/seo";
import { Breadcrumbs, breadcrumbJsonLd, type Crumb } from "./breadcrumbs";
import { JsonLd } from "./json-ld";
import { Pagination } from "./pagination";
import { ProductCard } from "./product-card";
import { FilterSidebar } from "./filter-sidebar";
import { LiveFilterForm } from "./live-filter-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Shared by /[category] and /[category]/[sub]. The heading and sub-category links render before the product grid streams. */
export function CategoryView({ category, trail, basePath, searchParams }: { category: Category; trail: Crumb[]; basePath: string; searchParams: SearchParams }) {
  const children = category.children ?? [];
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <JsonLd data={breadcrumbJsonLd(trail, absoluteUrl)} />
      <Breadcrumbs trail={trail} />
      <header className="on-dark relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2a2018] via-[#15110e] to-[#0c0a09] px-6 py-8 sm:px-10 sm:py-10">
        <span aria-hidden="true" className="absolute -right-10 -top-16 size-64 rounded-full bg-gold/15 blur-3xl" />
        <p className="relative text-xs font-medium uppercase tracking-[0.28em] text-gold">Collection</p>
        <h1 className="relative mt-2 text-4xl sm:text-5xl">{category.name}</h1>
        {category.description && <p className="relative mt-3 max-w-2xl text-pretty leading-relaxed text-ink/75">{category.description}</p>}
      </header>

      {children.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${category.name} categories`}>
          {children.map((child) => (
            <li key={child.slug}>
              <Link href={`${basePath}/${child.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-black/15 bg-white px-5 text-sm font-medium transition hover:border-gold hover:text-gold">
                {child.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Suspense fallback={<ListingSkeleton />}>
        <Listing categorySlug={category.slug} basePath={basePath} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

export async function Listing({ categorySlug, basePath, searchParams, searchLabel = "Search in this category" }: { categorySlug?: string; basePath: string; searchParams: SearchParams; searchLabel?: string }) {
  const { query, form, linkParams } = parseListingParams(await searchParams);
  const [result, facets] = await Promise.all([getProducts(categorySlug ? { ...query, category: categorySlug } : query), getFacets(query.q, categorySlug)]);
  const { current_page: page, per_page: perPage, total } = result.meta;
  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  const active = Boolean(form.q || form.min_price || form.max_price || form.in_stock || form.on_sale || form.brands.length > 0);

  return (
    <LiveFilterForm basePath={basePath} className="mt-8 lg:grid lg:grid-cols-[16.5rem_1fr] lg:items-start lg:gap-8">
      <input id="filters-open" type="checkbox" className="peer sr-only" aria-label="Show filters" />
      <label htmlFor="filters-open" className="mb-4 flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-black/15 bg-white px-4 text-sm font-semibold peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-gold lg:hidden">
        Filters{active ? " (on)" : ""} <span aria-hidden="true">▾</span>
      </label>
      <aside aria-label="Filters" className="mb-6 hidden peer-checked:block lg:sticky lg:top-40 lg:mb-0 lg:block">
        <FilterSidebar basePath={basePath} values={form} facets={facets} currentCategory={categorySlug} searchLabel={searchLabel} />
      </aside>

      <section aria-labelledby="results-heading" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="results-heading" className="!font-sans text-sm !font-normal tracking-normal text-muted" role="status">
            {total === 0 ? "No products" : `Showing ${from}–${to} of ${total} ${total === 1 ? "product" : "products"}`}
          </h2>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Sort by</span>
            <select name="sort" defaultValue={form.sort || "newest"} className="min-h-10 rounded-lg border border-black/15 bg-white px-3 text-sm font-medium text-ink">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>

        {result.data.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-black/20 bg-white p-10 text-center">
            <p className="font-medium">No products match your filters.</p>
            <p className="mt-1 text-sm text-muted">Try a different search, widen the price range, or clear the filters.</p>
            <Link href={basePath} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-gold px-6 font-semibold text-midnight transition">
              Clear filters
            </Link>
          </div>
        ) : (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {result.data.map((product, i) => (
              <li key={product.slug}>
                <ProductCard product={product} priority={i < 3} />
              </li>
            ))}
          </ul>
        )}

        <Pagination basePath={basePath} params={linkParams} current={result.meta.current_page} last={result.meta.last_page} />
      </section>
    </LiveFilterForm>
  );
}

export function ListingSkeleton() {
  return (
    <div className="mt-8" aria-hidden="true">
      <div className="h-16 animate-pulse rounded-2xl bg-white sm:h-24" />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-gold/10 bg-white">
            <div className="aspect-[4/5] animate-pulse bg-black/5" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded bg-black/10" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-black/10" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-black/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
