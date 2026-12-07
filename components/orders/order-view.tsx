import Image from "next/image";
import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import { PayPanel } from "@/components/payments/pay-panel";
import type { Order, PaymentGateway } from "@/lib/api/types";
import { orderStatusLabel, orderStatusTone } from "@/lib/orders/status";
import { packLabel } from "@/lib/money";

/** One order's details. Shared by the guest confirmation page and the signed-in account order page. */
export function OrderView({ order, backHref, backLabel, gateways = [] }: { order: Order; backHref: string; backLabel: string; gateways?: PaymentGateway[] }) {
  const delivered = order.status === "paid" && order.fulfilment?.status === "delivered";
  const deliveredAt = order.timeline?.find((t) => /deliver/i.test(t.type) && !/fail|out/i.test(t.type))?.at ?? null;
  const path = [["processing", "Processing"], ["out_for_delivery", "Out for delivery"], ["delivered", "Delivered"]] as const;
  const at = order.fulfilment?.status === "unfulfilled" ? -1 : path.findIndex(([key]) => key === order.fulfilment?.status);
  // Steps still ahead of a paid order that is moving normally (a failed delivery has no "next" step to promise).
  const upcoming = order.status === "paid" && order.fulfilment && order.fulfilment.status !== "delivery_failed" ? path.slice(at + 1).map(([, label]) => label) : [];
  const steps = [...(order.timeline ?? []).map((t) => ({ label: t.label, at: t.at as string | null, done: true })), ...upcoming.map((label) => ({ label, at: null as string | null, done: false }))];
  const hasTimeline = (order.timeline?.length ?? 0) > 0;
  const tone: "good" | "wait" | "bad" = order.status === "paid" ? "good" : order.status === "pending_payment" ? "wait" : "bad";
  const heading =
    delivered ? "Order delivered!" : order.status === "paid" ? "Thank you! Your order is paid" : order.status === "pending_payment" ? "Order placed: payment needed" : order.status === "expired" ? "This order has expired" : "This order was cancelled";
  const time = order.reservation_expires_at
    ? new Intl.DateTimeFormat("en-NG", { timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(order.reservation_expires_at))
    : null;

  return (
    <>
      <div className="on-dark relative isolate overflow-hidden rounded-2xl bg-[#0c0a09] p-6 sm:p-8">
        {delivered && (
          <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full md:w-3/5 [mask-image:linear-gradient(to_right,transparent,black_45%)]">
            <Image src="/mockup/courier-delivered.jpg" alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover object-[50%_18%] opacity-60 md:opacity-100" />
          </div>
        )}
        <div className="max-w-md">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className={`flex size-14 shrink-0 items-center justify-center rounded-full text-white ${tone === "good" ? "bg-emerald-500" : tone === "wait" ? "bg-amber-500" : "bg-rose-600"}`}>
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                {tone === "good" ? <path d="m5 12 4 4 10-10" /> : tone === "wait" ? <path d="M12 7v5l3 2" /> : <path d="m6 6 12 12M18 6 6 18" />}
              </svg>
            </span>
            <h1 className="text-3xl font-semibold leading-tight">{heading}</h1>
          </div>
          <p className="mt-4 text-sm text-ink/80">
            {delivered ? <>Your order <strong>#{order.reference}</strong> has been delivered.</> : <>Order <strong>#{order.reference}</strong> · <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${orderStatusTone(order.status)}`}>{orderStatusLabel(order.status)}</span></>}
          </p>
          {delivered && deliveredAt && <p className="mt-1 text-sm text-ink/80">Delivered on: {formatDateTime(deliveredAt)}</p>}
          {delivered && (
            <Link href={backHref} className="btn-shine mt-5 inline-flex min-h-12 items-center rounded-xl bg-gold px-6 font-semibold text-midnight transition hover:bg-[#dcb86e]">
              {backHref.startsWith("/account") ? "Track Another Order" : "Continue shopping"}
            </Link>
          )}
        </div>
      </div>

      <div className="@container mt-6"><div className={`grid items-start gap-6 ${hasTimeline ? "@xl:grid-cols-[2fr_3fr]" : ""}`}>
          {order.timeline && order.timeline.length > 0 && (
            <section className="on-dark rounded-2xl bg-[#0c0a09] p-5 sm:p-6 @xl:sticky @xl:top-28" aria-labelledby="tracking-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id="tracking-heading" className="text-lg font-semibold">Order timeline</h2>
                {order.fulfilment && order.status === "paid" && !delivered && <p className="rounded-full bg-gold/15 px-3 py-0.5 text-xs font-semibold text-gold">{order.fulfilment.label}</p>}
              </div>
              <ol className={`mt-6 flex flex-col`}>
                {steps.map((step, i) => {
                  const isLast = i === steps.length - 1;
                  const nextDone = !isLast && steps[i + 1].done;
                  const current = step.done && !steps[i + 1]?.done && !isLast;
                  return (
                    <li key={`${step.label}-${i}`} className={`relative flex items-start gap-4 pb-10 last:pb-0`}>
                      {!isLast && <span aria-hidden="true" className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-[3px] rounded-full ${nextDone ? "bg-emerald-500" : "bg-white/30"}`} />}
                      <span aria-hidden="true" className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${step.done ? "bg-emerald-500 text-white" : "border-2 border-white/25 bg-[#0c0a09]"} ${current ? "ring-4 ring-emerald-500/30" : ""}`}>
                        {step.done && <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4 10-10" /></svg>}
                      </span>
                      <span className={`block`}>
                        <span className={`block text-sm font-semibold ${step.done ? "text-emerald-400" : "text-ink/55"}`}>{step.label}{!step.done && <span className="sr-only"> (not yet)</span>}</span>
                        {step.at && <span className="mt-0.5 block text-xs text-ink/65">{formatDateTime(step.at)}</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
              {order.shipment && (order.shipment.carrier || order.shipment.tracking_reference) && (
                <p className="mt-6 border-t border-white/10 pt-4 text-sm text-ink/80">
                  {order.shipment.carrier && <span>Carrier: {order.shipment.carrier}. </span>}
                  {order.shipment.tracking_reference && <span>Tracking reference: <strong>{order.shipment.tracking_reference}</strong>. </span>}
                  {order.shipment.estimated_delivery_at && order.fulfilment?.status !== "delivered" && <span>Expected {formatDateTime(order.shipment.estimated_delivery_at)}.</span>}
                </p>
              )}
            </section>
          )}
          <div className="space-y-4">
            {order.status === "pending_payment" && (
              <>
                <p className="rounded-lg border-l-4 border-gold bg-white p-3 text-sm">
                  Your items are reserved{time ? ` until ${time}` : ""}. Complete the payment to confirm your order; unpaid orders are released automatically.
                </p>
                <PayPanel orderReference={order.reference} totalFormatted={order.total.formatted} gateways={gateways} />
              </>
            )}
            {order.status === "paid" && <p className="text-muted">We&apos;ve received your payment. A confirmation has been sent to {order.customer.email}.</p>}
            {(order.status === "expired" || order.status === "cancelled") && (
              <p className="text-muted">The reserved items were released. Your cart is still saved if you&apos;d like to try again.</p>
            )}
          <section className="rounded-2xl border border-burgundy/15 bg-white p-4" aria-labelledby="items-heading">
            <h2 id="items-heading" className="text-lg font-semibold text-accent">
              Items
            </h2>
            <ul className="mt-2 divide-y divide-burgundy/10">
              {order.items.map((item) => (
                <li key={item.sku} className="flex justify-between gap-3 py-3 text-sm">
                  <span>
                    {item.product_name}{" "}
                    <span className="text-muted">
                      · {item.variant_name}{packLabel(item.units_per_pack)} × {item.quantity}
                    </span>
                  </span>
                  <span className="font-medium">{item.line_total.formatted}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1 border-t border-burgundy/10 pt-3 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{order.subtotal.formatted}</dd>
              </div>
              {order.discount.kobo > 0 && (
                <div className="flex justify-between">
                  <dt>Discount{order.discount_code ? ` (${order.discount_code})` : ""}</dt>
                  <dd>-{order.discount.formatted}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Delivery ({order.delivery.zone})</dt>
                <dd>{order.delivery_fee.kobo === 0 ? "Free" : order.delivery_fee.formatted}</dd>
              </div>
              <div className="flex justify-between border-t border-burgundy/10 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd>{order.total.formatted}</dd>
              </div>
            </dl>
          </section>

          <section className="grid gap-4 sm:grid-cols-2" aria-label="Delivery and contact">
            <div className="rounded-2xl border border-burgundy/15 bg-white p-4 text-sm">
              <h2 className="font-semibold text-accent">Delivering to</h2>
              <p className="mt-1">{order.customer.name}</p>
              <p>{order.delivery.address}</p>
              <p>
                {order.delivery.city}, {order.delivery.state}
              </p>
              {order.delivery.carrier && <p className="mt-1 text-muted">Delivered by {order.delivery.carrier}</p>}
              {order.delivery.instructions && <p className="mt-1 text-muted">{order.delivery.instructions}</p>}
            </div>
            <div className="rounded-2xl border border-burgundy/15 bg-white p-4 text-sm">
              <h2 className="font-semibold text-accent">Contact</h2>
              <p className="mt-1">{order.customer.email}</p>
              <p>{order.customer.phone}</p>
            </div>
          </section>
          <div className="flex flex-wrap gap-3 pt-2">
            {order.status === "paid" && (
              <Link href={`/orders/${order.reference}/receipt`} className="inline-flex min-h-12 items-center rounded-full bg-gold px-6 font-semibold text-midnight transition hover:bg-[#dcb86e]">
                View receipt
              </Link>
            )}
            {!delivered && (
              <Link href={backHref} className="inline-flex min-h-12 items-center rounded-full border border-burgundy px-6 font-semibold text-accent">
                {backLabel}
              </Link>
            )}
          </div>
        </div>
      </div></div>
    </>
  );
}
