"use client";

import { useState } from "react";
import type { ProductImage as ProductImageData } from "@/lib/api/types";
import { ProductImage } from "./product-image";

/** Main picture with a column of thumbnails (a row on phones). Tapping a thumbnail swaps the main picture. */
export function ProductGallery({ images, name, brand, category }: { images: ProductImageData[]; name: string; brand?: string | null; category?: string | null }) {
  const [index, setIndex] = useState(0);
  const shown = images[index] ?? images[0] ?? null;
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto md:w-[4.5rem] md:shrink-0 md:flex-col md:overflow-visible" aria-label="Pictures of this product">
          {images.slice(0, 6).map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show picture ${i + 1} of ${Math.min(images.length, 6)}`}
                aria-pressed={i === index}
                className={`relative block size-[4.5rem] overflow-hidden rounded-xl border-2 bg-white transition ${i === index ? "border-gold" : "border-black/10 hover:border-black/30"}`}
              >
                <ProductImage image={image} name={name} sizes="72px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative aspect-[4/5] min-w-0 flex-1 overflow-hidden rounded-2xl border border-black/10 bg-white">
        <ProductImage key={shown?.url ?? "none"} image={shown} name={name} brand={brand} category={category} priority sizes="(min-width: 768px) 50vw, 100vw" />
      </div>
    </div>
  );
}
