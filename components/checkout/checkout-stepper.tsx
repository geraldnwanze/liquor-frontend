/** Where the shopper is in the flow. Checkout is one page of details; payment and confirmation follow once the order is placed. */
export function CheckoutStepper() {
  const steps = [
    { n: 1, label: "Your details", state: "current" },
    { n: 2, label: "Payment", state: "next" },
    { n: 3, label: "Confirmation", state: "next" },
  ] as const;
  return (
    <ol aria-label="Checkout steps" className="mt-5 flex items-center gap-2 sm:gap-4">
      {steps.map((s, i) => (
        <li key={s.n} aria-current={s.state === "current" ? "step" : undefined} className="flex flex-1 items-center gap-2 sm:gap-3 last:flex-none">
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${s.state === "current" ? "bg-gold text-midnight" : "border border-black/20 text-muted"}`}>{s.n}</span>
          <span className={`text-sm ${s.state === "current" ? "font-semibold" : "text-muted"}`}>{s.label}</span>
          {i < steps.length - 1 && <span aria-hidden="true" className="h-px flex-1 bg-black/15" />}
        </li>
      ))}
    </ol>
  );
}
