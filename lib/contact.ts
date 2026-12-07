/** The shop's contact details as staff entered them; null means that way of reaching us isn't offered. */
export type Contact = { phone: string | null; whatsapp: string | null };

export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, "")}`;

export const whatsappHref = (number: string): string => `https://wa.me/${number.replace(/\D/g, "")}`;
