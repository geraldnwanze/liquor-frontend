"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { staffLoginAction, type StaffLoginState } from "@/app/actions/staff-auth";
import { IDLE } from "@/lib/auth/form-state";
import { useResetOnLeave } from "@/lib/use-reset-on-leave";

const input = "min-h-12 w-full rounded-lg border border-white/20 bg-white/5 px-3 text-white placeholder:text-white/40 focus:border-gold";

export function StaffLoginForm({ next }: { next: string }) {
  const leftPage = useResetOnLeave();
  const [restarts, setRestarts] = useState(0);
  return <SignIn key={`${leftPage}-${restarts}`} next={next} onRestart={() => setRestarts((n) => n + 1)} />;
}

function SignIn({ next, onRestart }: { next: string; onRestart: () => void }) {
  const [state, action, pending] = useActionState<StaffLoginState, FormData>(staffLoginAction, IDLE);
  // Held here so the second step can send them again; the server never sends the password back.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const redirectTo = state.status === "success" ? state.redirectTo : undefined;
  useEffect(() => {
    if (redirectTo) window.location.assign(redirectTo);
  }, [redirectTo]);
  const needsCode = Boolean(state.needsCode);
  const busy = pending || state.status === "success";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.status === "error" && (
        <p role={state.asking ? "status" : "alert"} className={`rounded-lg border-l-4 bg-white/5 p-3 text-sm ${state.asking ? "border-gold text-white/85" : "border-rose-400 text-rose-200"}`}>
          {state.message}
        </p>
      )}
      <div className={needsCode ? "hidden" : "space-y-4"}>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Work email
          <input name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input name="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </label>
      </div>
      {needsCode && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Authentication code
          <input name="code" required autoFocus autoComplete="one-time-code" maxLength={32} className={`${input} tracking-widest`} />
          <span className="text-xs font-normal text-white/60">The 6 digits from your authenticator app, or one of your recovery codes.</span>
        </label>
      )}
      <button disabled={busy} className="min-h-12 w-full rounded-lg bg-gold px-6 font-semibold text-midnight transition hover:bg-[#dcb86e] disabled:opacity-60">
        {busy ? "Signing in…" : needsCode ? "Verify and sign in" : "Sign in"}
      </button>
      <p className="text-center text-sm">
        {needsCode ? (
          <button type="button" onClick={onRestart} className="text-white/70 underline underline-offset-4 hover:text-white">Use a different account</button>
        ) : (
          <Link href="/forgot-password" className="text-white/70 underline underline-offset-4 hover:text-white">Forgot your password?</Link>
        )}
      </p>
    </form>
  );
}
