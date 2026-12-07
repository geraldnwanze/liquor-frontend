import Link from "next/link";
import { Suspense } from "react";
import { AccountLink } from "@/components/account/account-link";
import { CartButton } from "@/components/cart/cart-button";
import { DeliveryPicker } from "@/components/layout/delivery-picker";
import { SearchBox } from "@/components/layout/search-box";
import { InstallButton } from "@/components/pwa/install-button";
import { getBranding, getCategories, getContact, getDeliveryZones, getFacets, getFooterPages, getHomepage } from "@/lib/api/catalog";
import { brand } from "@/lib/brand";
import { BrandMark } from "@/components/layout/brand-mark";

const navLink = "inline-flex min-h-11 items-center gap-1 whitespace-nowrap px-3 text-sm font-medium text-ink/85 transition hover:text-gold";
const menu = "invisible absolute left-0 top-full z-40 min-w-56 translate-y-1 rounded-2xl border border-gold/20 bg-[#15110f] p-3 opacity-0 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.8)] transition duration-150 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100";
const menuLink = "block rounded-lg px-3 py-2 text-sm text-ink/85 transition hover:bg-gold/10 hover:text-gold";

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export async function SiteHeader() {
  const [categories, branding, hp, facets, pages, zones, contacts] = await Promise.all([getCategories(), getBranding(), getHomepage(), getFacets(), getFooterPages(), getDeliveryZones(), getContact()]);
  const announcement = hp.announcement_text ?? "Adults only · Secure online payment · Track every order from checkout to your door";
  const about = pages.find((p) => /^about/.test(p.slug));
  const contact = pages.find((p) => /^contact/.test(p.slug));
  const brands = (facets?.brands ?? []).slice(0, 8);
  return (
    <header className="on-dark print:hidden sticky top-0 z-30 border-b border-gold/15 bg-[#0c0a09]/95 pt-[env(safe-area-inset-top)] text-ink backdrop-blur supports-[backdrop-filter]:bg-[#0c0a09]/90">
      <div className={`border-b border-gold/10 bg-black ${hp.announcement_text ? "" : "hidden sm:block"}`}>
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4">
          {/* Up here, not in the main menu, which has no room to spare at laptop widths. */}
          <Link href="/bulk-orders" className="hidden shrink-0 text-xs text-ink/85 transition hover:text-gold md:block">Bulk &amp; event orders</Link>
          <p className="min-w-0 flex-1 py-1.5 text-center text-xs tracking-wide text-gold">
            {hp.announcement_link ? (
              hp.announcement_link.startsWith("/") ? <Link href={hp.announcement_link} className="underline-offset-4 hover:underline">{announcement}</Link> : <a href={hp.announcement_link} rel="noopener noreferrer" className="underline-offset-4 hover:underline">{announcement}</a>
            ) : (
              announcement
            )}
          </p>
          <DeliveryPicker zones={zones} contact={contacts} className="hidden shrink-0 md:block" />
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 lg:gap-4">
        <Link href="/" className="group mr-2 flex min-w-0 shrink-0 items-center gap-3">
          <BrandMark name={branding.name} logoUrl={branding.logoUrl} />
          {/* With a logo the name is only for screen readers (logos usually carry the name already). */}
          <span className={`truncate font-display text-xl font-semibold tracking-wide text-gold ${branding.logoUrl ? "sr-only" : ""}`}>
            <span className="sm:hidden">{brand.shortName}</span>
            <span className="hidden sm:inline">{branding.name}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            <li className="group relative">
              <Link href="/search" className={navLink}>Shop <Chevron /></Link>
              <div className={menu}>
                <ul className="min-w-60 space-y-0.5">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/${c.slug}`} className={`${menuLink} font-medium`}>{c.name}</Link>
                      {(c.children ?? []).length > 0 && (
                        <ul className="mb-1 ml-3 border-l border-gold/15 pl-2">
                          {(c.children ?? []).map((s) => (
                            <li key={s.slug}><Link href={`/${c.slug}/${s.slug}`} className="block rounded-md px-3 py-1.5 text-[13px] text-ink/65 transition hover:text-gold">{s.name}</Link></li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                  <li className="mt-1 border-t border-gold/15 pt-1"><Link href="/search" className={`${menuLink} font-medium text-gold`}>All products →</Link></li>
                </ul>
              </div>
            </li>
            {brands.length > 0 && (
              <li className="group relative">
                <Link href="/search" className={navLink}>Brands <Chevron /></Link>
                <div className={menu}>
                  <ul className="min-w-52">
                    {brands.map((b) => (
                      <li key={b.slug}><Link href={`/search?brand=${b.slug}`} className={menuLink}>{b.name} <span className="text-xs text-ink/45">({b.count})</span></Link></li>
                    ))}
                  </ul>
                </div>
              </li>
            )}
            <li className="group relative">
              <Link href="/search?on_sale=1" className={navLink}>Offers <Chevron /></Link>
              <div className={menu}>
                <ul className="min-w-52">
                  <li><Link href="/search?on_sale=1" className={menuLink}>Reduced right now</Link></li>
                  <li><Link href="/#new-arrivals" className={menuLink}>New arrivals</Link></li>
                  <li><Link href="/search?in_stock=1&sort=price_asc" className={menuLink}>In stock, lowest price first</Link></li>
                </ul>
              </div>
            </li>
            {about && <li><Link href={`/info/${about.slug}`} className={navLink}>About</Link></li>}
            {contact && <li><Link href={`/info/${contact.slug}`} className={navLink}>Contact</Link></li>}
          </ul>
        </nav>

        <SearchBox id="header-search" className="mx-2 hidden min-w-[11rem] max-w-sm flex-1 md:block lg:ml-auto" />
        <div className="ml-auto flex items-center gap-1 md:ml-0 sm:gap-2">
          <InstallButton />
          <Link href="/account/wishlist" aria-label="Your wishlist" className="hidden size-11 items-center justify-center rounded-full hover:bg-white/10 sm:inline-flex">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
            </svg>
          </Link>
          {/* usePathname() resolves at request time; until then show the signed-out link (identical for everyone). */}
          <Suspense
            fallback={
              <Link href="/login" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium">
                Sign in
              </Link>
            }
          >
            <AccountLink />
          </Suspense>
          <CartButton />
        </div>
      </div>
      <div className="mx-auto px-4 pb-3 md:hidden">
        <SearchBox id="header-search-mobile" />
        <DeliveryPicker zones={zones} contact={contacts} className="mt-1" />
      </div>
      {categories.length > 0 && (
        <nav aria-label="Categories" className="border-t border-gold/10 lg:hidden">
          <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="inline-flex min-h-11 items-center whitespace-nowrap px-3 tracking-wide text-ink/80 transition hover:text-gold">
                  {c.name}
                </Link>
              </li>
            ))}
            <li><Link href="/bulk-orders" className="inline-flex min-h-11 items-center whitespace-nowrap px-3 tracking-wide text-ink/80 transition hover:text-gold">Bulk orders</Link></li>
            <li className="ml-auto">
              <Link href="/search" className="inline-flex min-h-11 items-center whitespace-nowrap px-3 font-medium tracking-wide text-gold transition hover:text-ink">
                All products
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
