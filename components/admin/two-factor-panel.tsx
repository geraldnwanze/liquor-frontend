"use client";

import { useActionState, useEffect, useState } from "react";
import { setUpTwoFactorAction, turnOffTwoFactorAction, type TwoFactorState } from "@/app/actions/admin-two-factor";
import { FormResult } from "@/components/admin/form-result";
import { input, primary, secondary } from "@/components/admin/form-styles";
import { IDLE } from "@/lib/auth/form-state";
import { useResetOnLeave } from "@/lib/use-reset-on-leave";

type Status = { enabled: boolean; required: boolean; recoveryCodesRemaining: number };

export function TwoFactorPanel(status: Status) {
  const leftPage = useResetOnLeave();
  return <Panel key={leftPage} {...status} />;
}

function Panel({ enabled, required, recoveryCodesRemaining }: Status) {
  const [state, action, pending] = useActionState<TwoFactorState, FormData>(setUpTwoFactorAction, IDLE);

  if (state.recoveryCodes) return <RecoveryCodes codes={state.recoveryCodes} />;
  if (enabled) return <TurnOff required={required} remaining={recoveryCodesRemaining} />;

  return (
    <div className="space-y-4">
      <p className="text-sm">
        <span className="mr-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">Off</span>
        Anyone with your password can sign in as you.
      </p>
      {state.setup ? (
        <form key="confirm" action={action} className="space-y-4">
          <ol className="list-decimal space-y-3 pl-5 text-sm">
            <li>
              Open an authenticator app (Google Authenticator, Microsoft Authenticator or similar), choose to enter a setup key, and type this one:
              <code className="mt-2 block w-fit rounded-lg bg-stone-100 px-3 py-2 text-base font-semibold tracking-wider break-all">{state.setup.secret.match(/.{1,4}/g)?.join(" ")}</code>
              <span className="mt-1 block text-muted">On this phone already? <a href={state.setup.uri} className="underline underline-offset-4">Add it to your app</a>.</span>
            </li>
            <li>Type the 6-digit code the app now shows.</li>
          </ol>
          <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
            Code from the app
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={8} className={`${input} tracking-widest`} />
          </label>
          <div className="flex flex-col gap-2">
            <button disabled={pending} className={`${primary} self-start`}>{pending ? "Checking…" : "Turn on"}</button>
            <FormResult state={state} />
          </div>
        </form>
      ) : (
        <form key="start" action={action} className="space-y-4">
          <PasswordField />
          <div className="flex flex-col gap-2">
            <button disabled={pending} className={`${primary} self-start`}>{pending ? "Starting…" : "Set up two-step sign-in"}</button>
            <FormResult state={state} />
          </div>
        </form>
      )}
    </div>
  );
}

function PasswordField() {
  return (
    <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
      Your password
      <input name="password" type="password" required autoComplete="current-password" className={input} />
    </label>
  );
}

function RecoveryCodes({ codes }: { codes: string[] }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4">
      <p role="status" className="text-sm font-medium text-emerald-800">Two-step sign-in is on.</p>
      <p className="text-sm">Save these recovery codes somewhere safe, away from your phone. Each one signs you in once if you lose it. <strong>They are not shown again.</strong></p>
      <ul className="grid max-w-sm grid-cols-2 gap-2 rounded-lg bg-stone-100 p-4 font-mono text-sm">
        {codes.map((code) => <li key={code}>{code}</li>)}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={secondary} onClick={async () => { await navigator.clipboard.writeText(codes.join("\n")); setCopied(true); }}>{copied ? "Copied" : "Copy codes"}</button>
        <button type="button" className={primary} onClick={() => window.location.reload()}>I have saved them</button>
      </div>
    </div>
  );
}

function TurnOff({ required, remaining }: { required: boolean; remaining: number }) {
  const [state, action, pending] = useActionState<TwoFactorState, FormData>(turnOffTwoFactorAction, IDLE);
  const done = state.status === "success";
  useEffect(() => {
    if (done) window.location.reload();
  }, [done]);

  return (
    <div className="space-y-4">
      <p className="text-sm">
        <span className="mr-2 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900">On</span>
        Signing in needs your password and a code from your app.
      </p>
      <p className="text-sm text-muted">{remaining} recovery {remaining === 1 ? "code" : "codes"} left. To get a new set, or to move to a new phone, turn this off and set it up again.{required && " The rest of the admin is locked in between."}</p>
      <form action={action} className="space-y-4 border-t border-stone-200 pt-4">
        <PasswordField />
        <div className="flex flex-col gap-2">
          <button disabled={pending || done} className={`${secondary} self-start`}>{pending || done ? "Turning off…" : "Turn off"}</button>
          <FormResult state={state} />
        </div>
      </form>
    </div>
  );
}
