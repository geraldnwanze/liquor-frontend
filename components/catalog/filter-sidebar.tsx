import Link from "next/link";
import type { Facets } from "@/lib/api/types";
import type { ListingParams } from "@/lib/listing-params";

const box = "rounded-lg border border-black/15 bg-white px-3 text-sm text-ink focus:border-gold";
const heading = "mb-3 text-sm font-semibold";

/**
 * The "Filter by" column. Everything here is a field of the live filter form (ticking a brand or typing a price
 * updates the results), except the category links, which go to that category's page.
 */
export function FilterSidebar({ basePath, values, facets, currentCategory, searchLabel }: { basePath: string; values: ListingParams["form"]; facets: Facets | null; currentCategory?: string; searchLabel: string }) {
  const active = Boolean(values.q || values.min_price || values.max_price || values.in_stock || values.on_sale || values.brands.length > 0);
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="!font-sans text-base font-semibold">Filter by</h2>
        {active && <Link href={basePath} className="text-xs font-medium text-gold underline-offset-4 hover:underline">Clear all</Link>}
      </div>

      <label className="mt-4 flex flex-col gap-1.5 text-sm">
        <span className="font-medium">{searchLabel}</span>
        <input type="search" name="q" defaultValue={values.q} maxLength={100} className={`min-h-10 ${box}`} />
      </label>

      {facets && facets.categories.length > 0 && (
        <nav aria-label="Categories" className="mt-6 border-t border-black/10 pt-5">
          <p className={heading}>Category</p>
          <ul className="space-y-1 text-sm">
            {facets.categories.map((c) => {
              const here = c.slug === currentCategory || c.children.some((s) => s.slug === currentCategory);
              return (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} aria-current={c.slug === currentCategory ? "page" : undefined} className={`flex min-h-9 items-center justify-between rounded-md px-2 transition hover:bg-black/5 ${here ? "font-semibold" : "text-ink/80"}`}>
                    <span>{c.name}</span>
                    <span className="text-xs text-muted">{c.count}</span>
                  </Link>
                  {here && c.children.length > 0 && (
                    <ul className="ml-3 border-l border-black/10 pl-2">
                      {c.children.map((s) => (
                        <li key={s.slug}>
                          <Link href={`/${c.slug}/${s.slug}`} aria-current={s.slug === currentCategory ? "page" : undefined} className={`flex min-h-8 items-center justify-between rounded-md px-2 text-[13px] transition hover:bg-black/5 ${s.slug === currentCategory ? "font-semibold text-gold" : "text-ink/70"}`}>
                            <span>{s.name}</span>
                            <span className="text-xs text-muted">{s.count}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {facets && facets.brands.length > 0 && (
        <fieldset className="mt-6 border-t border-black/10 pt-5">
          <legend className="sr-only">Brand</legend>
          <p className={heading} aria-hidden="true">Brand</p>
          <ul className="max-h-60 space-y-1 overflow-y-auto pr-1 text-sm">
            {facets.brands.map((b) => (
              <li key={b.slug}>
                <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-1 hover:bg-black/5">
                  <input type="checkbox" name="brand" value={b.slug} defaultChecked={values.brands.includes(b.slug)} className="size-4 accent-[#c28a2c]" />
                  <span className="flex-1">{b.name}</span>
                  <span className="text-xs text-muted">{b.count}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      <fieldset className="mt-6 border-t border-black/10 pt-5">
        <legend className="sr-only">Price range</legend>
        <p className={heading} aria-hidden="true">Price range (₦)</p>
        <div className="flex items-center gap-2">
          <label className="flex-1 text-xs text-muted">
            <span className="sr-only">Minimum price in naira</span>
            <input type="number" name="min_price" inputMode="numeric" min={0} placeholder={facets ? String(facets.price.min) : "Min"} defaultValue={values.min_price} className={`min-h-10 w-full ${box}`} />
          </label>
          <span aria-hidden="true" className="text-muted">–</span>
          <label className="flex-1 text-xs text-muted">
            <span className="sr-only">Maximum price in naira</span>
            <input type="number" name="max_price" inputMode="numeric" min={0} placeholder={facets ? String(facets.price.max) : "Max"} defaultValue={values.max_price} className={`min-h-10 w-full ${box}`} />
          </label>
        </div>
      </fieldset>

      <div className="mt-6 space-y-1 border-t border-black/10 pt-4 text-sm">
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-1 hover:bg-black/5">
          <input type="checkbox" name="in_stock" value="1" defaultChecked={values.in_stock} className="size-4 accent-[#c28a2c]" />
          In stock only
        </label>
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-1 hover:bg-black/5">
          <input type="checkbox" name="on_sale" value="1" defaultChecked={values.on_sale} className="size-4 accent-[#c28a2c]" />
          On sale
        </label>
      </div>
      <noscript><button className="mt-4 min-h-10 w-full rounded-lg bg-gold text-sm font-semibold text-midnight">Apply</button></noscript>
    </div>
  );
}
