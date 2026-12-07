"use client";

import { usePathname } from "next/navigation";
import { telHref, whatsappHref, type Contact } from "@/lib/contact";

const PHONE = "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z";
const CHAT = "M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21zM8.5 9.5c0 3 3 6 6 6l1.2-1.4-2.2-1-1 .9a5 5 0 0 1-2.5-2.5l.9-1-1-2.2-1.4 1.2z";

function Button({ href, label, d, className, external = false }: { href: string; label: string; d: string; className: string; external?: boolean }) {
  return (
    <a href={href} aria-label={label} title={label} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`flex size-12 items-center justify-center rounded-full shadow-lg transition hover:scale-105 motion-reduce:transform-none ${className}`}>
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </a>
  );
}

/** Call and WhatsApp buttons in the corner. Left off checkout so they never sit over the pay button. */
export function FloatingContact({ phone, whatsapp }: Contact) {
  const pathname = usePathname();
  if ((!phone && !whatsapp) || pathname === "/checkout") return null;

  return (
    <div className="print:hidden fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-20 flex flex-col gap-3 md:bottom-6">
      {phone && <Button href={telHref(phone)} label={`Call us on ${phone}`} d={PHONE} className="border border-gold/40 bg-[#0c0a09] text-gold" />}
      {whatsapp && <Button href={whatsappHref(whatsapp)} label="Chat with us on WhatsApp" d={CHAT} className="bg-[#25D366] text-[#0c0a09]" external />}
    </div>
  );
}
