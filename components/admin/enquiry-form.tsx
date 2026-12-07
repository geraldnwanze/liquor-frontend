"use client";

import { startTransition, useActionState } from "react";
import { updateEnquiryAction } from "@/app/actions/admin-enquiries";
import { FormResult } from "@/components/admin/form-result";
import { input, primary, textarea } from "@/components/admin/form-styles";
import type { AdminEnquiry } from "@/lib/api/types";
import { IDLE } from "@/lib/auth/form-state";

export function EnquiryForm({ enquiry }: { enquiry: AdminEnquiry }) {
  const [state, action, pending] = useActionState(updateEnquiryAction.bind(null, enquiry.id), IDLE);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-start"
    >
      <label className="flex flex-col gap-1 text-xs font-medium">
        Progress
        <select name="status" defaultValue={enquiry.status} className={input}>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium">
        Staff note
        <textarea name="staff_note" defaultValue={enquiry.staff_note ?? ""} maxLength={2000} rows={2} className={textarea} />
      </label>
      <div className="flex flex-col gap-1 sm:pt-5">
        <button disabled={pending} className={primary}>{pending ? "Saving…" : "Save"}</button>
        <FormResult state={state} />
      </div>
    </form>
  );
}
