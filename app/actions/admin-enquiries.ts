"use server";

import { revalidatePath } from "next/cache";
import { adminWrite } from "@/lib/api/admin";
import { toError } from "@/lib/api/result";
import type { FormState } from "@/lib/auth/form-state";
import { isUuid } from "@/lib/ids";

export async function updateEnquiryAction(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  if (!isUuid(id)) return { status: "error", message: "That request wasn't valid." };
  const note = fd.get("staff_note");
  const res = await adminWrite("PATCH", `/enquiries/${id}`, { status: fd.get("status"), staff_note: typeof note === "string" ? note.slice(0, 2000) : null });
  if (!res) return { status: "error", message: "We couldn't reach the API, or your session has ended. Sign in again if this continues." };
  if (res.status !== 200) return { status: "error", message: toError(res).message };
  revalidatePath("/admin/enquiries");
  return { status: "success", message: "Saved." };
}
