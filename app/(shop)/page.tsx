import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/catalog/product-card";
import { CategoryGrid } from "@/components/home/category-grid";
import { TrustBar } from "@/components/home/trust-bar";
import { getBestSellers, getCategories, getHomepage, getPaymentGateways, getProducts } from "@/lib/api/catalog";

const PROMISES = [
  { title: "Pay securely online", text: "You pay on your card provider's own page. We never see your card details.", icon: "M3 7h18v10H3zM3 11h18M7 15h3" },
  { title: "Follow your order", text: "A clear timeline from confirmation to delivery, and a receipt when you've paid.", icon: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z" },
  { title: "Adults only", text: "Everything here is for customers of legal drinking age. Our driver may ask for ID.", icon: "M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z" },
];

const EMBERS = [
  { x: "8%", s: "3px", t: "11s", d: "0s", dx: "30px" }, { x: "18%", s: "2px", t: "9s", d: "-3s", dx: "-20px" }, { x: "31%", s: "4px", t: "13s", d: "-6s", dx: "24px" },
  { x: "46%", s: "2px", t: "10s", d: "-1s", dx: "-34px" }, { x: "58%", s: "3px", t: "12s", d: "-8s", dx: "18px" }, { x: "69%", s: "4px", t: "14s", d: "-4s", dx: "-26px" },
  { x: "79%", s: "2px", t: "9s", d: "-7s", dx: "32px" }, { x: "90%", s: "3px", t: "11s", d: "-2s", dx: "-18px" },
];

const STEPS = [
  { n: "01", title: "Choose", text: "Browse the collection or search for a bottle." },
  { n: "02", title: "Pay", text: "Check out as a guest or with an account." },
  { n: "03", title: "Track", text: "Watch your order move from packed to delivered." },
];

/** A button link: site paths use client navigation; https addresses open as ordinary links. */
function CtaLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>{children}</Link>
  ) : (
    <a href={href} rel="noopener noreferrer" className={className}>{children}</a>
  );
}

function SectionHeading({ id, eyebrow, title, href, cta }: { id: string; eyebrow: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="reveal flex items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-burgundy"><span aria-hidden="true" className="h-0.5 w-8 bg-burgundy/60" />{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl text-accent sm:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-burgundy transition hover:gap-2 hover:text-burgundy-deep">
          {cta ?? "View all"} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const [categories, newest, bestSellers, hp, gateways] = await Promise.all([getCategories(), getProducts({ sort: "newest", per_page: 24 }), getBestSellers(4), getHomepage(), getPaymentGateways()]);
  const featured = categories.filter((c) => c.is_featured);
  const tiles = featured.length > 0 ? featured : categories.slice(0, 6);
  const arrivals = newest.data.slice(0, 8);
  const primary = hp.hero_primary_label && hp.hero_primary_href ? { label: hp.hero_primary_label, href: hp.hero_primary_href } : { label: "Shop now", href: "/search" };
  const secondary = hp.hero_secondary_label && hp.hero_secondary_href ? { label: hp.hero_secondary_label, href: hp.hero_secondary_href } : tiles[0] ? { label: `Browse ${tiles[0].name}`, href: `/${tiles[0].slug}` } : null;
  const onSale = newest.data.filter((p) => p.compare_at_price !== null && p.in_stock).slice(0, 4);

  return (
    <>
      <section className="on-dark grain relative isolate overflow-hidden bg-[#0c0a09]">
        <div aria-hidden="true" className="absolute right-0 top-0 -z-20 h-[calc(100%-7rem)] aspect-[372/308] max-w-full [mask-image:linear-gradient(to_right,transparent,black_30%)]">
          <Image src={hp.hero_image_url ?? "/mockup/hero.jpg"} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-right-bottom opacity-50 sm:opacity-100" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0c0a09] via-[#0c0a09]/80 to-transparent lg:via-[#0c0a09]/55 lg:to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-[#0c0a09] to-transparent" />
        <div aria-hidden="true" className="aurora absolute inset-0 -z-10 bg-[radial-gradient(55%_75%_at_82%_35%,rgba(201,146,44,0.28),transparent_70%),radial-gradient(45%_55%_at_6%_100%,rgba(201,163,90,0.12),transparent_70%)]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          {EMBERS.map((e, i) => <span key={i} className="ember" style={{ "--x": e.x, "--s": e.s, "--t": e.t, "--d": e.d, "--dx": e.dx } as React.CSSProperties} />)}
        </div>
        <div className="mx-auto flex min-h-[26rem] max-w-6xl items-center px-4 py-12 sm:py-16 lg:min-h-[28rem]">
          <div className="max-w-xl">
            <h1 className="rise-in text-balance text-5xl leading-[1.04] sm:text-6xl lg:text-7xl">
              {hp.hero_title ?? "Good drinks."}{" "}
              {(hp.hero_title ? hp.hero_title_emphasis : (hp.hero_title_emphasis ?? "Great moments.")) && <span className="text-shine block">{hp.hero_title ? hp.hero_title_emphasis : (hp.hero_title_emphasis ?? "Great moments.")}</span>}
            </h1>
            <p className="rise-in mt-6 max-w-md text-pretty text-lg leading-relaxed text-ink/80 [--delay:0.2s]">{hp.hero_text ?? "Premium wines, whiskey, rums and more. Delivered to your door."}</p>
            <div className="rise-in mt-8 flex flex-wrap gap-3 [--delay:0.32s]">
              <CtaLink href={primary.href} className="btn-shine inline-flex min-h-13 items-center gap-2 rounded-full bg-gold px-8 text-base font-semibold text-midnight shadow-[0_12px_30px_-10px_rgba(212,160,74,0.8)] transition hover:-translate-y-0.5 motion-reduce:hover:translate-y-0">
                {primary.label} <span aria-hidden="true">→</span>
              </CtaLink>
              {secondary && (
                <CtaLink href={secondary.href} className="inline-flex min-h-13 items-center rounded-full border border-white/25 px-8 text-base font-semibold text-ink transition hover:-translate-y-0.5 hover:border-gold hover:text-gold motion-reduce:hover:translate-y-0">
                  {secondary.label}
                </CtaLink>
              )}
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-6">
          <div className="overflow-hidden rounded-2xl"><TrustBar gateways={gateways.map((g) => g.label).filter((label) => !/development|test/i.test(label))} /></div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 pt-12" aria-labelledby="shop-by-category">
          <SectionHeading id="shop-by-category" eyebrow="Explore" title="Shop by Category" href="/search" cta="View all" />
          <CategoryGrid categories={categories} />
        </section>
      )}

      {hp.show_best_sellers && bestSellers.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 pt-20" aria-labelledby="best-sellers-h">
          <SectionHeading id="best-sellers-h" eyebrow="Most loved" title="Best sellers" href="/search" />
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {bestSellers.map((product, i) => (
              <li key={product.slug} className="reveal">
                <ProductCard product={product} priority={i < 2} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {hp.show_new_arrivals && arrivals.length > 0 && (
        <section id="new-arrivals" className="mx-auto w-full max-w-6xl scroll-mt-28 px-4 pt-20" aria-labelledby="new-arrivals-h">
          <SectionHeading id="new-arrivals-h" eyebrow="Just in" title="New arrivals" href="/search" />
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {arrivals.map((product, i) => (
              <li key={product.slug} className="reveal">
                <ProductCard product={product} priority={i < 4} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {hp.show_on_sale && onSale.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 pt-20" aria-labelledby="on-sale-h">
          <SectionHeading id="on-sale-h" eyebrow="Offers" title="Reduced right now" />
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {onSale.map((product) => (
              <li key={product.slug} className="reveal">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {hp.show_how_it_works && (
      <section className="mx-auto w-full max-w-6xl px-4 pt-20" aria-labelledby="how-it-works">
        <SectionHeading id="how-it-works" eyebrow="Simple" title="From shelf to door" />
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="reveal group relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-gold/40 motion-reduce:hover:translate-y-0">
              <span aria-hidden="true" className="font-display text-6xl text-burgundy/20 transition duration-500 group-hover:text-burgundy/50">{s.n}</span>
              <h3 className="mt-2 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      )}

      {hp.show_promises && (
      <section aria-label="Why shop with us" className="mx-auto w-full max-w-6xl px-4 pt-12">
        <ul className="grid gap-4 sm:grid-cols-3">
          {PROMISES.map((p) => (
            <li key={p.title} className="reveal flex gap-4 rounded-2xl border border-black/10 bg-white p-5 transition duration-300 hover:border-gold/40">
              <svg viewBox="0 0 24 24" className="mt-0.5 size-6 shrink-0 text-burgundy" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={p.icon} />
              </svg>
              <div>
                <h2 className="!font-sans text-sm font-semibold tracking-wide">{p.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      )}
    </>
  );
}
