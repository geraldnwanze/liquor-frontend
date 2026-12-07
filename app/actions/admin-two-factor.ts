"use server";

import { adminWrite } from "@/lib/api/admin";
import { toError } from "@/lib/api/result";
import type { FormState } from "@/lib/auth/form-state";

export type TwoFactorState = FormState & { setup?: { secret: string; uri: string }; recoveryCodes?: string[] };

const field = (fd: FormData, key: string, max: number) => {
  const v = fd.get(key);
  return typeof v === "string" ? v.slice(0, max) : "";
};

function failure(res: Awaited<ReturnType<typeof adminWrite>>): TwoFactorState {
  if (!res) return { status: "error", message: "We couldn't reach the API, or your session has ended. Sign in again if this continues." };
  const err = toError(res);
  if (err.code === "rate_limited") return { status: "error", message: "Too many attempts. Please wait a minute and try again." };
  return { status: "error", message: err.fieldErrors?.password?.[0] ?? err.fieldErrors?.code?.[0] ?? err.message };
}

/** One action for both setup steps, so the setup key stays on screen while a code is being checked. */
export async function setUpTwoFactorAction(prev: TwoFactorState, fd: FormData): Promise<TwoFactorState> {
  if (!prev.setup) {
    const res = await adminWrite("POST", "/two-factor", { password: field(fd, "password", 200) });
    if (res?.status !== 200) return failure(res);
    return { status: "success", setup: (res.json as { data: { secret: string; uri: string } }).data };
  }

  const res = await adminWrite("POST", "/two-factor/confirm", { code: field(fd, "code", 32) });
  if (res?.status !== 200) return { ...failure(res), setup: prev.setup };
  return { status: "success", recoveryCodes: (res.json as { data: { recovery_codes: string[] } }).data.recovery_codes };
}

export async function turnOffTwoFactorAction(_prev: TwoFactorState, fd: FormData): Promise<TwoFactorState> {
  const res = await adminWrite("DELETE", "/two-factor", { password: field(fd, "password", 200) });
  return res?.status === 200 ? { status: "success" } : failure(res);
}
