import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs, breadcrumbJsonLd, type Crumb } from "@/components/catalog/breadcrumbs";
import { JsonLd } from "@/components/catalog/json-ld";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { ProductTabs } from "@/components/catalog/product-tabs";
import { Stars } from "@/components/catalog/stars";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import { HeartButton } from "@/components/wishlist/heart-button";
import { VariantPicker } from "@/components/catalog/variant-picker";
import { getAllProductSlugs, getCategory, getPaymentGateways, getProduct, getPublicSettings } from "@/lib/api/catalog";
import type { Product } from "@/lib/api/types";
import { absoluteUrl, koboToDecimal } from "@/lib/seo";

// Blocking route by design: the slug is validated before any HTML is sent, so unknown URLs get a real 404
// (this relies on partialPrefetching being off; see next.config.ts).
export const instant = false;

export async function generateStaticParams() {
  // The build needs the API reachable (see docs). Placeholder only keeps the route valid for Cache Components.
  const slugs = await getAllProductSlugs(12);
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };

  const path = `/products/${product.slug}`;
  const image = product.images[0]?.url;
  return {
    title: product.seo.title,
    description: product.seo.description ?? undefined,
    alternates: { canonical: path },
    openGraph: {
      title: product.seo.title,
      description: product.seo.description ?? undefined,
      url: path,
      type: "website",
      images: image ? [{ url: image, alt: product.images[0]?.alt ?? product.name }] : undefined,
    },
  };
}

async function trailFor(product: Product): Promise<Crumb[]> {
  const trail: Crumb[] = [{ name: "Home", href: "/" }];
  if (product.category) {
    const category = await getCategory(product.category.slug);
    if (category?.parent) trail.push({ name: category.parent.name, href: `/${category.parent.slug}` });
    trail.push({ name: product.category.name, href: category?.parent ? `/${category.parent.slug}/${category.slug}` : `/${product.category.slug}` });
  }
  trail.push({ name: product.name, href: `/products/${product.slug}` });
  return trail;
}

function productJsonLd(product: Product) {
  const url = absoluteUrl(`/products/${product.slug}`);
  const discontinued = product.status === "discontinued";
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url,
    description: product.short_description ?? product.description ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    image: product.images.length ? product.images.map((i) => i.url) : undefined,
    // Only real data: a rating is emitted once at least one approved review exists.
    aggregateRating: product.rating ? { "@type": "AggregateRating", ratingValue: product.rating.average, reviewCount: product.rating.count } : undefined,
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      name: v.name,
      url,
      priceCurrency: "NGN",
      price: koboToDecimal((v.sale_price ?? v.price).kobo),
      availability: discontinued ? "https://schema.org/Discontinued" : v.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    })),
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [trail, settings] = await Promise.all([trailFor(product), getPublicSettings()]);
  const discontinued = product.status === "discontinued";
  const gateways = await getPaymentGateways();
  const benefits = [
    { title: "Secure payment", text: gateways.length > 0 ? `Pay with ${gateways.map((g) => g.label).join(" or ")}` : "Pay on your card provider's own page", d: "M3 7h18v10H3zM3 11h18M7 15h3" },
    { title: "Track your order", text: "A clear timeline from packed to delivered", d: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z" },
    { title: "Adults only", text: "18+ · our driver may ask for ID", d: "M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z" },
  ];
  const details: [string, string | null][] = [
    ["Brand", product.brand?.name ?? null],
    ["Type", product.category?.name ?? null],
    ["Country of origin", product.country_of_origin],
    ["Alcohol by volume", product.abv ? `${product.abv}%` : null],
    ["Flavour profile", product.flavor_profile?.length ? product.flavor_profile.join(", ") : null],
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <JsonLd data={productJsonLd(product)} />
      <JsonLd data={breadcrumbJsonLd(trail, absoluteUrl)} />
      <Breadcrumbs trail={trail} />

      <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
        <ProductGallery images={product.images} name={product.name} brand={product.brand?.name} category={product.category?.name} />

        <div className="space-y-6 md:sticky md:top-32 md:self-start">
          <header>
            <div className="mb-2 flex flex-wrap gap-2">
              {discontinued && <Badge tone="muted">Discontinued</Badge>}
              {product.is_demo && <Badge tone="demo">Demo product: details not verified</Badge>}
            </div>
            {product.brand && <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">{product.brand.name}</p>}
            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="text-balance text-3xl leading-tight text-ink sm:text-4xl">{product.name}</h1>
              <HeartButton slug={product.slug} name={product.name} className="mt-2 shrink-0 border border-gold/25" />
            </div>
            {product.rating && (
              <p className="mt-2 flex items-center gap-2 text-sm">
                <Stars rating={product.rating} showCount={false} />
                <span className="font-semibold text-gold">{product.rating.average.toFixed(1)}</span>
                <span className="text-muted">({product.rating.count} {product.rating.count === 1 ? "review" : "reviews"})</span>
              </p>
            )}
            {product.short_description && <p className="mt-4 text-pretty text-lg leading-relaxed text-ink/70">{product.short_description}</p>}
          </header>

          <VariantPicker variants={product.variants} discontinued={discontinued} maxQuantity={settings.commerce.max_quantity_per_line} />

          {product.is_age_restricted && (
            <p className="rounded-xl border border-gold/15 border-l-4 border-l-gold bg-white p-4 text-sm leading-relaxed text-muted">
              This product contains alcohol and can only be sold to adults of legal drinking age. Please drink responsibly.
            </p>
          )}

          <ul className="divide-y divide-black/10 rounded-2xl border border-black/10 bg-white text-sm">
            {benefits.map((b) => (
              <li key={b.title} className="flex items-center gap-3 px-4 py-3">
                <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={b.d} /></svg>
                <span><span className="block font-semibold">{b.title}</span><span className="block text-xs text-muted">{b.text}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ProductTabs
        reviewCount={product.rating?.count ?? 0}
        description={
          <div className="grid gap-10">
            {product.description && <TextSection title="About this product" text={product.description} />}
            {product.tasting_notes && <TextSection title="Tasting notes" text={product.tasting_notes} />}
            {product.serving_suggestions && <TextSection title="Serving and pairing" text={product.serving_suggestions} />}
            {product.authenticity_note && <TextSection title="Authenticity and sourcing" text={product.authenticity_note} />}
            <dl className="divide-y divide-black/10 border-y border-black/10 text-sm">
              {details
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-medium text-ink">{value}</dd>
                  </div>
                ))}
            </dl>
          </div>
        }
        reviews={
          <Suspense fallback={<div className="mt-8 h-40 max-w-3xl animate-pulse rounded-2xl bg-black/5" aria-hidden="true" />}>
            <ReviewsSection slug={product.slug} />
          </Suspense>
        }
      />
    </div>
  );
}

function TextSection({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h2 className="text-2xl text-accent">{title}</h2>
      {/* Plain text from the CMS (HTML is stripped server-side); React escapes it on output. */}
      <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/70">{text}</p>
    </section>
  );
}
