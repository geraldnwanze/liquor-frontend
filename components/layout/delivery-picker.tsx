"use client";

import { useId, useRef } from "react";
import type { DeliveryZone } from "@/lib/api/types";
import { statesFor } from "@/lib/checkout/coverage";
import { type Contact, telHref, whatsappHref } from "@/lib/contact";
import { setDeliveryState, useDeliveryState } from "@/lib/delivery/preference";

/** "Deliver to …" in the header: the fee and delivery time for a state, before anything is in the cart. */
export function DeliveryPicker({ zones, contact, className = "" }: { zones: DeliveryZone[]; contact: Contact; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const preferred = useDeliveryState();
  const states = statesFor(zones);
  // A remembered state we no longer deliver to is treated as no choice.
  const state = preferred && states.includes(preferred) ? preferred : "";
  const inState = zones.filter((z) => z.state === state);
  const cheapest = inState.length > 0 ? inState.reduce((a, b) => (b.fee.kobo < a.fee.kobo ? b : a)) : null;
  const hasStateWide = inState.some((z) => z.city === null);

  if (states.length === 0) return null;

  return (
    <div className={className}>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" className="inline-flex min-h-8 max-w-full items-center gap-1.5 text-xs text-ink/85 transition hover:text-gold">
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
        </svg>
        <span className="truncate">
          {state && cheapest ? (
            <>
              Deliver to <strong className="font-semibold">{state}</strong> · {inState.length > 1 ? "from " : ""}{cheapest.fee.formatted}
            </>
          ) : (
            "Choose your delivery state"
          )}
        </span>
        <span aria-hidden="true">▾</span>
      </button>

      <dialog ref={dialog} aria-labelledby={`${id}-title`} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-gold/30 bg-[#15110f] p-5 text-left text-[#f0e8da] backdrop:bg-black/60">
        <h2 id={`${id}-title`} className="text-lg font-semibold">Where should we deliver?</h2>
        <label className="mt-3 flex flex-col gap-1 text-sm font-medium">
          State
          <select value={state} onChange={(e) => setDeliveryState(e.target.value)} className="min-h-11 rounded-lg border border-white/25 bg-[#0c0a09] px-3 text-[#f0e8da]">
            <option value="">Select your state</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>

        <div aria-live="polite">
          {inState.length > 0 && (
            <ul className="mt-4 divide-y divide-white/10 text-sm">
              {inState.map((z) => (
                <li key={z.name} className="flex items-start justify-between gap-3 py-2.5">
                  <span>
                    <span className="block font-medium">{z.city ?? (inState.length > 1 ? `Elsewhere in ${state}` : `All of ${state}`)}</span>
                    <span className="block text-xs text-[#aa9e92]">{[z.estimate, z.carrier ? `by ${z.carrier}` : "our own delivery"].filter(Boolean).join(" · ")}</span>
                    {z.free_threshold && <span className="block text-xs text-[#d6b36c]">Free on orders from {z.free_threshold.formatted}</span>}
                  </span>
                  <span className="font-semibold tabular-nums">{z.fee.formatted}</span>
                </li>
              ))}
            </ul>
          )}
          {inState.length > 0 && !hasStateWide && <p className="text-xs text-[#aa9e92]">In {state} we only deliver to the areas listed.</p>}
        </div>

        {(contact.whatsapp || contact.phone) && (
          <p className="mt-3 text-xs text-[#aa9e92]">
            Your area not listed?{" "}
            {contact.whatsapp ? (
              <a href={whatsappHref(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Ask us on WhatsApp</a>
            ) : (
              <a href={telHref(contact.phone as string)} className="underline underline-offset-4">Call us</a>
            )}
          </p>
        )}
        <button type="button" onClick={() => dialog.current?.close()} className="mt-4 min-h-11 w-full rounded-lg bg-gold px-6 font-semibold text-midnight">Done</button>
      </dialog>
    </div>
  );
}
