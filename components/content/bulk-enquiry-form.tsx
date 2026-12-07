"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import { submitBulkEnquiryAction } from "@/app/actions/engagement";
import { Field, inputClass } from "@/components/ui/field";
import { IDLE } from "@/lib/auth/form-state";
import { useDeliveryState } from "@/lib/delivery/preference";
import { useResetOnLeave } from "@/lib/use-reset-on-leave";

const EVENTS = [
  ["wedding", "Wedding"],
  ["burial", "Burial or memorial"],
  ["party", "Party or celebration"],
  ["corporate", "Company event or gifts"],
  ["resale", "Bar, shop or resale"],
  ["other", "Something else"],
] as const;

export function BulkEnquiryForm({ states }: { states: string[] }) {
  const leftPage = useResetOnLeave();
  return <Form key={leftPage} states={states} />;
}

function Form({ states }: { states: string[] }) {
  const [state, action, pending] = useActionState(submitBulkEnquiryAction, IDLE);
  const preferred = useDeliveryState();
  const [typedState, setTypedState] = useState<string | null>(null);
  const listId = useId();
  // The button is at the bottom of a long form; the answer is at the top.
  const outcome = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.status !== "idle") outcome.current?.scrollIntoView({ block: "center" });
  }, [state]);
  const errorOf = (key: string) => (state.status === "error" ? state.fieldErrors?.[key]?.[0] : undefined);

  if (state.status === "success") {
    return <p ref={outcome} role="status" className="rounded-2xl border border-gold/40 bg-gold/10 p-6">{state.message}</p>;
  }

  return (
    // Submitted by hand so a rejected request keeps what was typed (a form action would clear it).
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6"
    >
      {state.status === "error" && <p ref={outcome} role="alert" className="rounded-lg border-l-4 border-danger p-3 text-sm">{state.message}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={errorOf("name")}>{(p) => <input {...p} name="name" required maxLength={120} autoComplete="name" className={inputClass} />}</Field>
        <Field label="Mobile number" error={errorOf("phone")}>{(p) => <input {...p} name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="0803 123 4567" className={inputClass} />}</Field>
        <Field label="Email (optional)" error={errorOf("email")}>{(p) => <input {...p} name="email" type="email" maxLength={190} autoComplete="email" className={inputClass} />}</Field>
        <Field label="What is it for?" error={errorOf("event_type")}>
          {(p) => (
            <select {...p} name="event_type" required defaultValue="" className={inputClass}>
              <option value="" disabled>Choose one</option>
              {EVENTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          )}
        </Field>
        <Field label="Date needed (optional)" error={errorOf("event_date")}>{(p) => <input {...p} name="event_date" type="date" className={inputClass} />}</Field>
        <Field label="Number of guests (optional)" error={errorOf("guests")}>{(p) => <input {...p} name="guests" type="number" inputMode="numeric" min={1} max={100000} className={inputClass} />}</Field>
        <Field label="State" error={errorOf("state")}>
          {(p) => (
            <>
              <input {...p} name="state" required maxLength={80} list={listId} value={typedState ?? preferred ?? ""} onChange={(e) => setTypedState(e.target.value)} className={inputClass} />
              <datalist id={listId}>{states.map((s) => <option key={s} value={s} />)}</datalist>
            </>
          )}
        </Field>
        <Field label="Town or area (optional)" error={errorOf("city")}>{(p) => <input {...p} name="city" maxLength={80} className={inputClass} />}</Field>
      </div>
      <Field label="What drinks do you need?" error={errorOf("details")} hint="Brands, quantities or a budget. A rough idea is fine.">
        {(p) => <textarea {...p} name="details" required maxLength={2000} rows={5} className={`${inputClass} py-3`} />}
      </Field>
      {/* Left empty by people; scripts that fill every field give themselves away. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button disabled={pending} className="min-h-12 w-full rounded-lg bg-gold px-6 font-semibold text-midnight disabled:opacity-60 sm:w-auto">{pending ? "Sending…" : "Ask for a quote"}</button>
      <p className="text-xs text-muted">We use these details only to reply to this request. Alcohol is sold to adults only.</p>
    </form>
  );
}
