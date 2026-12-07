"use client";

import { useId, useState, type ReactNode } from "react";

/** Description / Reviews tabs. Both panels stay in the page (the reviews are real, indexable content); one is hidden at a time. */
export function ProductTabs({ description, reviews, reviewCount }: { description: ReactNode; reviews: ReactNode; reviewCount: number }) {
  const [tab, setTab] = useState<"description" | "reviews">("description");
  const base = useId();
  const tabs = [
    { id: "description" as const, label: "Description" },
    { id: "reviews" as const, label: reviewCount > 0 ? `Reviews (${reviewCount})` : "Reviews" },
  ];
  return (
    <div className="mt-14">
      <div role="tablist" aria-label="Product information" className="flex gap-1 border-b border-black/10">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`${base}-${t.id}-tab`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`${base}-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") setTab((cur) => (cur === "description" ? "reviews" : "description"));
            }}
            className={`-mb-px min-h-12 border-b-2 px-5 text-sm font-semibold transition ${tab === t.id ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`${base}-description`} role="tabpanel" aria-labelledby={`${base}-description-tab`} hidden={tab !== "description"} className="max-w-3xl pt-8">
        {description}
      </div>
      <div id={`${base}-reviews`} role="tabpanel" aria-labelledby={`${base}-reviews-tab`} hidden={tab !== "reviews"} className="pt-2">
        {reviews}
      </div>
    </div>
  );
}
