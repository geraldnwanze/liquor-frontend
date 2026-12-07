import type { Metadata } from "next";
import { BulkEnquiryForm } from "@/components/content/bulk-enquiry-form";
import { getContact, getDeliveryZones } from "@/lib/api/catalog";
import { statesFor } from "@/lib/checkout/coverage";
import { telHref, whatsappHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Bulk and event orders",
  description: "Drinks for weddings, burials, parties, company events and resale. Tell us what you need and we will send a quote.",
  alternates: { canonical: "/bulk-orders" },
};

export default async function BulkOrders() {
  const [zones, contact] = await Promise.all([getDeliveryZones(), getContact()]);
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-4xl sm:text-5xl">Bulk and event orders</h1>
      <p className="mt-3 text-muted">Weddings, burials, parties, company gifts or stock for your bar. Tell us what you need and we will reply with a quote. Sending this does not commit you to anything.</p>
      {(contact.phone || contact.whatsapp) && (
        <p className="mt-3 text-sm">
          In a hurry?{" "}
          {contact.whatsapp && <a href={whatsappHref(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">Chat on WhatsApp</a>}
          {contact.whatsapp && contact.phone && " or "}
          {contact.phone && <a href={telHref(contact.phone)} className="font-medium underline underline-offset-4">call {contact.phone}</a>}
        </p>
      )}
      <div className="mt-6">
        <BulkEnquiryForm states={statesFor(zones)} />
      </div>
    </div>
  );
}
