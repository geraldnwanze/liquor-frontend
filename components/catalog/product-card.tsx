import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Spotlight } from "@/components/ui/spotlight";
import { QuickAdd } from "./quick-add";
import type { ProductListItem } from "@/lib/api/types";
import { HeartButton } from "@/components/wishlist/heart-button";
import { Price } from "./price";
import { ProductImage } from "./product-image";
import { Stars } from "./stars";

export function ProductCard({ product, priority = false }: { product: ProductListItem; priority?: boolean }) {
  const onSale = product.compare_at_price !== null;
  return (
    <Spotlight className="h-full rounded-2xl">
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gold/10 bg-white transition duration-300 hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-[0_28px_60px_-20px_rgba(142,42,64,0.75)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/5] overflow-hidden transition duration-500 group-hover:[&_img]:scale-105 [&_img]:transition [&_img]:duration-700 motion-reduce:[&_img]:transition-none">
        <ProductImage image={product.image} name={product.name} brand={product.brand?.name} category={product.category?.name} priority={priority} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
          {onSale && <Badge tone="sale">Sale</Badge>}
          {product.status === "discontinued" && <Badge tone="muted">Discontinued</Badge>}
          {!product.in_stock && product.status !== "discontinued" && <Badge tone="muted">Out of stock</Badge>}
          {product.is_demo && <Badge tone="demo">Demo</Badge>}
        </div>
        <HeartButton slug={product.slug} name={product.name} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 border-t border-black/5 p-4">
        {product.brand && <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">{product.brand.name}</p>}
        <h3 className="font-display text-base font-semibold leading-snug sm:text-lg">
          {/* Stretched link: the whole card is one tap target with one accessible name. */}
          <Link href={`/products/${product.slug}`} className="line-clamp-2 after:absolute after:inset-0 group-hover:text-gold">
            {product.name}
          </Link>
        </h3>
        {product.rating && <Stars rating={product.rating} />}
        <div className="mt-auto pt-2">
          {product.price_from && <Price className="text-lg" current={product.price_from} regular={product.compare_at_price} prefix={product.variant_count > 1 ? "From" : undefined} />}
        </div>
        <div className="relative mt-2">
          {product.quick_add_variant_id ? (
            <QuickAdd variantId={product.quick_add_variant_id} name={product.name} />
          ) : (
            <span aria-hidden="true" className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-black/20 text-sm font-semibold transition group-hover:border-gold group-hover:text-gold">
              {product.in_stock ? "Select options" : "View details"}
            </span>
          )}
        </div>
      </div>
    </article>
    </Spotlight>
  );
}
