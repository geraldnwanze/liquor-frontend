const ICON = {
  pay: "M3 7h18v10H3zM3 11h18M7 15h3",
  track: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
  guest: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
  age: "M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z",
};

/** The four reassurances along the bottom of the hero. The payment line names the gateways that are actually open. */
export function TrustBar({ gateways }: { gateways: string[] }) {
  const items = [
    { title: "Secure Payments", text: gateways.length > 0 ? gateways.join(" & ") : "Pay on your card provider's page", d: ICON.pay },
    { title: "Track Your Order", text: "From packed to delivered", d: ICON.track },
    { title: "Guest Checkout", text: "No account needed", d: ICON.guest },
    { title: "Adults Only", text: "18+ · ID may be checked", d: ICON.age },
  ];
  return (
    <ul aria-label="Why shop with us" className="grid grid-cols-2 gap-y-5 border-t border-gold/15 bg-black/30 px-6 py-5 backdrop-blur sm:px-10 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-gold/15">
      {items.map((i) => (
        <li key={i.title} className="flex items-center gap-3 lg:px-6 lg:first:pl-0">
          <svg viewBox="0 0 24 24" className="size-8 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={i.d} /></svg>
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-tight">{i.title}</span>
            <span className="block text-xs leading-snug text-muted">{i.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
