"use client";

import { useActionState, useState } from "react";
import { removeCategoryImageAction, saveCategoryAction } from "@/app/actions/admin-taxonomy";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { FormResult, fieldError } from "@/components/admin/form-result";
import { input, primary, textarea } from "@/components/admin/form-styles";
import { Field } from "@/components/ui/field";
import type { AdminCategory } from "@/lib/api/types";
import { defaultCategoryPhoto } from "@/lib/category-photo";
import { IDLE } from "@/lib/auth/form-state";

export function CategoryForm({ category, all }: { category?: AdminCategory; all: AdminCategory[] }) {
  const [state, action, pending] = useActionState(saveCategoryAction.bind(null, category?.id ?? null), IDLE);
  const err = (k: string) => fieldError(state, k);
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const shown = preview ?? category?.image_url ?? (category ? defaultCategoryPhoto(category.name) : null);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPreview(null);
    if (!file) return setProblem(null);
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setProblem("Upload a PNG, JPEG or WebP picture.");
      e.target.value = "";
    } else if (file.size > 5 * 1024 * 1024) {
      setProblem("The picture must be 5 MB or smaller.");
      e.target.value = "";
    } else {
      setProblem(null);
      setPreview(URL.createObjectURL(file));
    }
  }
  // A category can sit under any other category (the API refuses loops); show the top level first.
  const parents = all.filter((c) => c.id !== category?.id).sort((a, b) => Number(Boolean(a.parent_id)) - Number(Boolean(b.parent_id)) || a.name.localeCompare(b.name));

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-4 rounded-lg border border-stone-200 bg-stone-50 p-4 sm:col-span-2 sm:grid-cols-[8rem_1fr]">
        <div className="grid aspect-square w-32 place-items-center overflow-hidden rounded-lg border border-stone-200 bg-white">
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element -- staff preview straight from the API or the chosen file
            <img src={shown} alt={category ? `${category.name} image` : "Chosen image"} className="size-full object-cover" />
          ) : (
            <span className="px-2 text-center text-xs text-muted">No image yet</span>
          )}
        </div>
        <div className="grid content-start gap-3">
          <Field label="Name" error={err("name")}>{(p) => <input name="name" required maxLength={120} defaultValue={category?.name} className={input} {...p} />}</Field>
          <Field label={category?.image_url ? "Replace image" : "Image"} error={problem ?? err("file")} hint="PNG, JPEG or WebP, up to 5 MB, at least 200 × 200 pixels. Saved together with the name.">
            {(p) => <input {...p} name="file" type="file" accept="image/png,image/jpeg,image/webp" onChange={onPick} className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-burgundy file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-ivory" />}
          </Field>
          {category?.image_url && <div><ConfirmButton label="Remove image" confirmLabel="Yes, remove" tone="danger" run={() => removeCategoryImageAction(category.id)} /></div>}
        </div>
      </div>
      <Field label="Sits under" error={err("parent_id")} hint="Leave empty for a top-level category.">
        {(p) => <select name="parent_id" defaultValue={category?.parent_id ?? ""} className={input} {...p}><option value="">Top level</option>{parents.map((c) => <option key={c.id} value={c.id}>{c.parent_id ? "— " : ""}{c.name}</option>)}</select>}
      </Field>
      <Field label="URL slug" error={err("slug")} hint={category ? "Changing this changes the category's web address." : "Leave blank to build it from the name."}>
        {(p) => <input name="slug" maxLength={190} defaultValue={category?.slug} className={input} {...p} />}
      </Field>
      <Field label="Order in menus" error={err("sort_order")} hint="Lower numbers come first.">
        {(p) => <input name="sort_order" type="number" min={0} max={9999} defaultValue={category?.sort_order ?? 0} className={input} {...p} />}
      </Field>
      <div className="sm:col-span-2"><Field label="Description" error={err("description")}>{(p) => <textarea name="description" rows={3} maxLength={5000} defaultValue={category?.description ?? ""} className={textarea} {...p} />}</Field></div>
      <div className="sm:col-span-2"><Field label="Or an image address (https)" error={err("image_url")} hint="Only used when no picture is uploaded above.">{(p) => <input name="image_url" type="url" maxLength={500} defaultValue={category?.image_url ?? ""} placeholder="https://…" className={input} {...p} />}</Field></div>
      <Field label="Search-result title" error={err("seo_title")}>{(p) => <input name="seo_title" maxLength={190} defaultValue={category?.seo_title ?? ""} className={input} {...p} />}</Field>
      <Field label="Search-result description" error={err("seo_description")}>{(p) => <input name="seo_description" maxLength={320} defaultValue={category?.seo_description ?? ""} className={input} {...p} />}</Field>
      <div className="flex flex-wrap gap-6 sm:col-span-2">
        <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} className="size-5" /> Visible in the shop</label>
        <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="is_featured" defaultChecked={category?.is_featured ?? false} className="size-5" /> Featured on the home page</label>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button disabled={pending || Boolean(problem)} className={primary}>{pending ? "Saving…" : category ? "Save changes" : "Create category"}</button>
        <FormResult state={state} />
      </div>
    </form>
  );
}
