"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import type { ProductVariant } from "@/lib/api/types";
import { formatNaira } from "@/lib/money";
import { Price } from "./price";

/** Size selector. Prices shown are for information only; the server re-prices everything at cart and checkout. */
export function VariantPicker({ variants, discontinued, maxQuantity }: { variants: ProductVariant[]; discontinued: boolean; maxQuantity: number }) {
  const cart = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  // Bottles first, then cases; a bottle is what a visitor starts on.
  const options = [...variants].sort((a, b) => a.units_per_pack - b.units_per_pack);
  const hasCases = options.some((v) => v.units_per_pack > 1);
  const [selectedId, setSelectedId] = useState(() => (options.find((v) => v.in_stock) ?? options[0])?.id);
  const selected = options.find((v) => v.id === selectedId) ?? options[0];

  if (!selected) return <p className="text-muted">This product is not currently available.</p>;

  const canBuy = selected.in_stock && !discontinued;
  const adding = cart.busyItemId === "add";

  async function addToCart(thenCheckout = false) {
    setFeedback(null);
    const result = await cart.add(selected.id, quantity);
    if (!result.ok) {
      setFeedback({ ok: false, text: result.message });
      return;
    }
    if (thenCheckout) {
      router.push("/checkout");
      return;
    }
    setFeedback({ ok: true, text: `Added ${quantity} × ${selected.name} to your cart.` });
    cart.openDrawer();
  }

  const current = selected.sale_price ?? selected.price;
  const percentOff = selected.sale_price && selected.price.kobo > selected.sale_price.kobo ? Math.round((1 - selected.sale_price.kobo / selected.price.kobo) * 100) : 0;

  // For a case: what one bottle works out at, and what is saved against buying them loose.
  const isCase = selected.units_per_pack > 1;
  const bottle = isCase ? variants.find((v) => v.id === selected.pack_of_variant_id) : undefined;
  const saving = bottle ? (bottle.sale_price ?? bottle.price).kobo * selected.units_per_pack - current.kobo : 0;

  const status = discontinued ? "Discontinued" : !selected.in_stock ? "Out of stock" : selected.low_stock ? "Low stock" : "In stock";

  return (
    <div className="space-y-4">
      {(options.length > 1 || hasCases) && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{hasCases ? "Bottle or case" : "Size"}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((v) => (
              <label
                key={v.id}
                className={`flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                  v.id === selected.id ? "border-burgundy bg-burgundy/10 text-accent" : "border-black/15 bg-white hover:border-burgundy/50"
                } ${!v.in_stock ? "opacity-60" : ""}`}
              >
                <input type="radio" name="variant" value={v.id} checked={v.id === selected.id} onChange={() => setSelectedId(v.id)} className="sr-only" />
                {v.name}
                {!v.in_stock && <span className="sr-only"> (out of stock)</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Price current={current} regular={selected.sale_price ? selected.price : null} className="text-3xl [&_s]:text-base" />
        {percentOff > 0 && <span className="rounded-md bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">{percentOff}% OFF</span>}
      </div>
      {isCase && (
        <p className="-mt-2 text-sm text-muted">
          {selected.units_per_pack} bottles · {formatNaira(Math.round(current.kobo / selected.units_per_pack / 100) * 100)} per bottle
          {saving > 0 && <span className="ml-2 font-semibold text-emerald-700">Save {formatNaira(saving)}</span>}
        </p>
      )}
      <p role="status" className={selected.in_stock && !discontinued ? "text-sm text-emerald-700" : "text-sm text-rose-700"}>
        {status} <span className="text-muted">· SKU {selected.sku}</span>
      </p>

      <div className="flex items-center gap-4">
        <span id="qty-label" className="text-sm font-medium">{isCase ? "Cases" : "Quantity"}</span>
        <div role="group" aria-labelledby="qty-label" className="inline-flex h-12 items-center rounded-lg border border-black/20 bg-white">
          <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={!canBuy || quantity <= 1} aria-label="Decrease quantity" className="size-12 text-xl transition hover:bg-black/5 disabled:opacity-40">−</button>
          <output aria-live="polite" className="min-w-10 text-center font-semibold tabular-nums">{quantity}</output>
          <button type="button" onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))} disabled={!canBuy || quantity >= maxQuantity} aria-label="Increase quantity" className="size-12 text-xl transition hover:bg-black/5 disabled:opacity-40">+</button>
        </div>
      </div>
      <div className="grid gap-3">
        <button
          type="button"
          onClick={() => void addToCart()}
          disabled={!canBuy || adding || !cart.online}
          className="btn-shine min-h-13 w-full rounded-xl bg-gold px-6 text-base font-semibold text-midnight shadow-[0_12px_26px_-14px_rgba(194,138,44,0.9)] transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          {discontinued ? "No longer available" : !selected.in_stock ? "Out of stock" : adding ? "Adding…" : "Add to Cart"}
        </button>
        {canBuy && (
          <button
            type="button"
            onClick={() => void addToCart(true)}
            disabled={adding || !cart.online}
            className="min-h-13 w-full rounded-xl bg-burgundy px-6 text-base font-semibold text-white transition hover:bg-burgundy-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buy Now
          </button>
        )}
      </div>
      {!cart.online && <p className="text-sm text-muted">You&apos;re offline. Reconnect to add items to your cart.</p>}
      <p role={feedback?.ok === false ? "alert" : "status"} className={`min-h-5 text-sm ${feedback?.ok === false ? "text-rose-700" : "text-emerald-700"}`}>
        {feedback?.text}
      </p>
    </div>
  );
}
