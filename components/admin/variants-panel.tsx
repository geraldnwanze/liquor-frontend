"use client";

import { useActionState, useState } from "react";
import { addVariantAction, adjustStockAction, deleteVariantAction, updateVariantAction } from "@/app/actions/admin-catalog";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { FormResult, fieldError } from "@/components/admin/form-result";
import { input, primary, secondary } from "@/components/admin/form-styles";
import { Field } from "@/components/ui/field";
import { IDLE } from "@/lib/auth/form-state";
import type { AdminVariant } from "@/lib/api/types";
import { koboToNairaInput, nairaToKobo } from "@/lib/format";
import { formatNaira } from "@/lib/money";

const REASONS: [string, string][] = [["received", "Stock received"], ["correction", "Count correction"], ["damaged", "Damaged or lost"], ["returned", "Returned to shelf"]];

/** What a customer pays: the sale price when it is genuinely lower. */
const sellingKobo = (price: number, sale: number | null) => (sale !== null && sale < price ? sale : price);

/** How much more the case costs than the same bottles bought singly; 0 when it doesn't, or there is nothing to compare. */
function caseExcessKobo(caseKobo: number | null, units: number, bottle: AdminVariant | undefined): number {
  if (!bottle || caseKobo === null || !Number.isInteger(units) || units < 2) return 0;
  return Math.max(0, caseKobo - sellingKobo(bottle.price_kobo, bottle.sale_price_kobo) * units);
}

/** A caution, not a block: staff may have a reason, but it is usually a typing mistake. */
function CaseExcessWarning({ excessKobo }: { excessKobo: number }) {
  if (excessKobo <= 0) return null;
  return (
    <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      This case costs {formatNaira(excessKobo)} more than buying the bottles singly. Check the price before saving.
    </p>
  );
}

function VariantFields({ variant, bottles = [], canSeeCost, creating, errorOf }: { variant?: AdminVariant; bottles?: AdminVariant[]; canSeeCost: boolean; creating: boolean; errorOf: (k: string) => string | undefined }) {
  const [packOf, setPackOf] = useState("");
  // A case holds no stock, so it has no opening stock or low-stock level.
  const isCase = creating ? packOf !== "" : Boolean(variant?.pack_of_variant_id);
  // Followed as they are typed, only to warn about a case dearer than its bottles.
  const [price, setPrice] = useState(() => koboToNairaInput(variant?.price_kobo));
  const [sale, setSale] = useState(() => koboToNairaInput(variant?.sale_price_kobo));
  const [units, setUnits] = useState(() => String(variant?.units_per_pack ?? 6));
  const bottle = isCase ? bottles.find((b) => b.id === (creating ? packOf : variant?.pack_of_variant_id)) : undefined;
  const priceKobo = nairaToKobo(price);
  const excess = caseExcessKobo(priceKobo === null ? null : sellingKobo(priceKobo, nairaToKobo(sale)), creating ? Number(units) : (variant?.units_per_pack ?? 1), bottle);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {creating && bottles.length > 0 && (
        <Field label="Sold as" error={errorOf("pack_of_variant_id")} hint="A case is sold from its bottle's stock.">
          {(p) => (
            <select name="pack_of_variant_id" value={packOf} onChange={(e) => setPackOf(e.target.value)} className={input} {...p}>
              <option value="">A single bottle or item</option>
              {bottles.map((b) => <option key={b.id} value={b.id}>A case of {b.name} ({b.sku})</option>)}
            </select>
          )}
        </Field>
      )}
      {creating && isCase && <Field label="Bottles in the case" error={errorOf("units_per_pack")}>{(p) => <input name="units_per_pack" required inputMode="numeric" defaultValue="6" onChange={(e) => setUnits(e.target.value)} className={input} {...p} />}</Field>}
      <Field label="Name" error={errorOf("name")} hint="e.g. 750 ml">{(p) => <input name="name" required maxLength={80} defaultValue={variant?.name} className={input} {...p} />}</Field>
      <Field label="SKU" error={errorOf("sku")}>{(p) => <input name="sku" required maxLength={64} defaultValue={variant?.sku} className={input} {...p} />}</Field>
      <Field label="Price (₦)" error={errorOf("price_kobo")}>{(p) => <input name="price" required inputMode="decimal" defaultValue={koboToNairaInput(variant?.price_kobo)} onChange={(e) => setPrice(e.target.value)} className={input} {...p} />}</Field>
      <Field label="Sale price (₦)" error={errorOf("sale_price_kobo")} hint="Blank for no sale. Must be lower than the price.">{(p) => <input name="sale_price" inputMode="decimal" defaultValue={koboToNairaInput(variant?.sale_price_kobo)} onChange={(e) => setSale(e.target.value)} className={input} {...p} />}</Field>
      {canSeeCost && <Field label="Cost price (₦)" error={errorOf("cost_price_kobo")}>{(p) => <input name="cost_price" inputMode="decimal" defaultValue={koboToNairaInput(variant?.cost_price_kobo)} className={input} {...p} />}</Field>}
      <Field label="Volume (ml)" error={errorOf("volume_ml")}>{(p) => <input name="volume_ml" inputMode="numeric" defaultValue={variant?.volume_ml ?? ""} className={input} {...p} />}</Field>
      <Field label="Barcode" error={errorOf("barcode")}>{(p) => <input name="barcode" maxLength={64} defaultValue={variant?.barcode ?? ""} className={input} {...p} />}</Field>
      {!isCase && <Field label="Low-stock alert at" error={errorOf("low_stock_threshold")}>{(p) => <input name="low_stock_threshold" inputMode="numeric" defaultValue={variant?.low_stock_threshold ?? 5} className={input} {...p} />}</Field>}
      {creating && !isCase && <Field label="Opening stock" error={errorOf("initial_stock")} hint="Recorded in the stock history.">{(p) => <input name="initial_stock" inputMode="numeric" defaultValue="0" className={input} {...p} />}</Field>}
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={variant?.is_active ?? true} className="size-4" /> Active (can be bought)</label>
      <div className="empty:hidden sm:col-span-2"><CaseExcessWarning excessKobo={excess} /></div>
    </div>
  );
}

function EditVariant({ productId, variant, bottles, canSeeCost }: { productId: string; variant: AdminVariant; bottles: AdminVariant[]; canSeeCost: boolean }) {
  const [state, action, pending] = useActionState(updateVariantAction.bind(null, productId, variant.id), IDLE);
  return (
    <form action={action} className="flex flex-col gap-3">
      <VariantFields variant={variant} bottles={bottles} canSeeCost={canSeeCost} creating={false} errorOf={(k) => fieldError(state, k)} />
      <div className="flex flex-col gap-2"><button disabled={pending} className={`${primary} self-start`}>{pending ? "Saving…" : "Save variant"}</button><FormResult state={state} /></div>
    </form>
  );
}

function StockForm({ productId, variant }: { productId: string; variant: AdminVariant }) {
  const [state, action, pending] = useActionState(adjustStockAction.bind(null, productId, variant.id), IDLE);
  return (
    <form action={action} key={state.status === "success" ? "ok" : "open"} className="grid gap-3 sm:grid-cols-3">
      <Field label="Change (+ add, - remove)" error={fieldError(state, "delta")}>{(p) => <input name="delta" required inputMode="numeric" className={input} {...p} />}</Field>
      <Field label="Reason" error={fieldError(state, "reason")}>{(p) => <select name="reason" className={input} {...p}>{REASONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}</Field>
      <Field label="Note" error={fieldError(state, "note")}>{(p) => <input name="note" maxLength={500} className={input} {...p} />}</Field>
      <div className="flex flex-col gap-2 sm:col-span-3"><button disabled={pending} className={`${secondary} self-start`}>{pending ? "Updating…" : "Adjust stock"}</button><FormResult state={state} /></div>
    </form>
  );
}

export function VariantsPanel({ productId, variants, canSeeCost, canAdjustStock, historyVariantId }: { productId: string; variants: AdminVariant[]; canSeeCost: boolean; canAdjustStock: boolean; historyVariantId: string | null }) {
  return (
    <ul className="divide-y divide-stone-100">
      {variants.map((v) => {
        const isCase = v.units_per_pack > 1;
        const low = v.is_active && !isCase && v.available <= v.low_stock_threshold;
        const dearer = isCase && caseExcessKobo(sellingKobo(v.price_kobo, v.sale_price_kobo), v.units_per_pack, variants.find((b) => b.id === v.pack_of_variant_id)) > 0;
        return (
          <li key={v.id} className="py-3">
            <details open={v.id === historyVariantId}>
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-sm">
                <span><span className="font-medium">{v.name}</span> <span className="text-xs text-muted">{v.sku}</span>{!v.is_active && <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-xs text-stone-700">Inactive</span>}{dearer && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">Dearer than singles</span>}</span>
                <span className="flex items-center gap-4 tabular-nums">
                  <span>{v.sale_price_kobo ? <><s className="text-muted">{formatNaira(v.price_kobo)}</s> {formatNaira(v.sale_price_kobo)}</> : formatNaira(v.price_kobo)}</span>
                  <span className={low ? "font-semibold text-red-700" : "text-muted"}>{v.available} {v.units_per_pack > 1 ? "cases " : ""}available{low && <span className="sr-only"> (low stock)</span>}</span>
                </span>
              </summary>
              <div className="mt-4 space-y-5 rounded-lg bg-stone-50 p-4">
                <p className="text-xs text-muted">
                  {isCase
                    ? `${v.units_per_pack} × ${variants.find((b) => b.id === v.pack_of_variant_id)?.name ?? "a deleted bottle"}. Stock is held and adjusted on the bottle.`
                    : `On hand ${v.on_hand} · reserved ${v.reserved} (held for unpaid orders)`}
                </p>
                <EditVariant productId={productId} variant={v} bottles={variants.filter((b) => b.units_per_pack === 1)} canSeeCost={canSeeCost} />
                {canAdjustStock && !isCase && (
                  <div className="border-t border-stone-200 pt-4">
                    <h3 className="mb-3 text-sm font-semibold">Adjust stock</h3>
                    <StockForm productId={productId} variant={v} />
                    <a href={`?history=${v.id}#variants`} className="mt-3 inline-block text-sm text-burgundy hover:underline">Show stock history</a>
                  </div>
                )}
                <div className="border-t border-stone-200 pt-4">
                  <ConfirmButton tone="danger" label="Delete variant" confirmLabel="Yes, delete variant" run={() => deleteVariantAction(productId, v.id)} />
                </div>
              </div>
            </details>
          </li>
        );
      })}
      {variants.length === 0 && <li className="py-4 text-sm text-muted">No variants yet. A product needs at least one active variant to be published.</li>}
    </ul>
  );
}

export function AddVariant({ productId, variants, canSeeCost }: { productId: string; variants: AdminVariant[]; canSeeCost: boolean }) {
  const [state, action, pending] = useActionState(addVariantAction.bind(null, productId), IDLE);
  return (
    <details className="rounded-lg border border-stone-200 p-4">
      <summary className="cursor-pointer text-sm font-medium">Add a variant</summary>
      <form action={action} key={state.status === "success" ? "ok" : "open"} className="mt-4 flex flex-col gap-3">
        <VariantFields bottles={variants.filter((v) => v.units_per_pack === 1)} canSeeCost={canSeeCost} creating errorOf={(k) => fieldError(state, k)} />
        <div className="flex flex-col gap-2"><button disabled={pending} className={`${primary} self-start`}>{pending ? "Adding…" : "Add variant"}</button><FormResult state={state} /></div>
      </form>
    </details>
  );
}
