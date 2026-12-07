import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/api/types";
import { defaultCategoryPhoto } from "@/lib/category-photo";

/** "Shop by Category": a row of portrait tiles, one per type of drink. A category's uploaded picture is used when there is one. */
export function CategoryGrid({ categories }: { categories: Category[] }) {
  const tiles = categories
    .flatMap((c) => ((c.children ?? []).length > 0 ? (c.children ?? []).map((s) => ({ href: `/${c.slug}/${s.slug}`, name: s.name, image: s.image_url, key: `${c.slug}/${s.slug}` })) : [{ href: `/${c.slug}`, name: c.name, image: c.image_url, key: c.slug }]))
    .slice(0, 6);
  if (tiles.length === 0) return null;
  return (
    <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
      {tiles.map((t) => (
        <li key={t.key} className="reveal">
          <Link href={t.href} className="on-dark group relative flex aspect-[1/1.05] flex-col justify-end overflow-hidden rounded-xl border border-black/10 bg-[#0c0a09] p-2.5 sm:p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-18px_rgba(0,0,0,0.6)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <Image src={t.image ?? defaultCategoryPhoto(t.name)} alt="" fill sizes="(min-width: 1024px) 16vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
            <span className="relative">
              <span className="block font-display text-sm font-semibold leading-tight text-white sm:text-lg">{t.name}</span>
              <span className="mt-0.5 hidden items-center gap-1 text-xs text-gold transition group-hover:gap-2 sm:flex">Discover more <span aria-hidden="true">→</span></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
