import Image from "next/image";
import { BottleRender, bottleKind } from "./bottle-render";
import type { ProductImage as ProductImageData } from "@/lib/api/types";

/** Product photo, or a neutral bottle placeholder until the business uploads one. */
export function ProductImage({
  image,
  name,
  sizes,
  priority = false,
  brand,
  category,
}: {
  image: ProductImageData | null;
  name: string;
  sizes: string;
  priority?: boolean;
  brand?: string | null;
  category?: string | null;
}) {
  if (!image) {
    return (
      <div className="relative flex h-full w-full items-end justify-center overflow-hidden bg-[radial-gradient(70%_60%_at_50%_45%,#ffffff_0%,#f3ede3_62%,#e9e0d1_100%)] pb-[7%] pt-[9%]" role="img" aria-label={`${name} (photo coming soon)`}>
        <span aria-hidden="true" className="absolute left-1/2 top-[42%] size-3/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/20 blur-3xl" />
        <BottleRender kind={bottleKind(name, category)} name={name} brand={brand} className="relative h-full drop-shadow-[0_16px_16px_rgba(60,40,20,0.35)]" />
      </div>
    );
  }
  return <Image src={image.url} alt={image.alt || name} fill sizes={sizes} priority={priority} className="object-cover" />;
}
