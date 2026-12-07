"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";

/** One-tap add to cart on a product card (single-size products only; the server still re-prices and checks stock). */
export function QuickAdd({ variantId, name }: { variantId: string; name: string }) {
  const cart = useCart();
  const [state, setState] = useState<"idle" | "adding" | "added" | "error">("idle");
  const [message, setMessage] = useState("");

  async function add() {
    setState("adding");
    const result = await cart.add(variantId, 1);
    if (result.ok) {
      setState("added");
      setMessage(`${name} added to your cart.`);
      cart.openDrawer();
      window.setTimeout(() => setState("idle"), 1800);
    } else {
      setState("error");
      setMessage(result.message);
    }
  }

  const label = state === "adding" ? "Adding…" : state === "added" ? "Added" : "Add to Cart";
  return (
    <>
      <button
        type="button"
        onClick={add}
        disabled={state === "adding"}
        aria-label={`Add ${name} to cart`}
        className={`btn-shine relative z-10 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-midnight shadow-[0_8px_18px_-10px_rgba(194,138,44,0.9)] transition duration-200 active:scale-[0.98] disabled:opacity-70 ${state === "added" ? "bg-emerald-400" : "bg-gold"}`}
      >
        {state === "added" && <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10" /></svg>}
        {state === "adding" && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-midnight/30 border-t-midnight motion-reduce:animate-none" />}
        <span aria-hidden="true">{label}</span>
      </button>
      <span role="status" className="sr-only">{state === "added" || state === "error" ? message : ""}</span>
      {state === "error" && <span aria-hidden="true" className="absolute inset-x-3 bottom-14 z-10 rounded-lg bg-black/85 px-3 py-2 text-xs text-danger">{message}</span>}
    </>
  );
}
