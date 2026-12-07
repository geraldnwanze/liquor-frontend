"use client";

import { useSyncExternalStore } from "react";

/** The state a shopper chose to have things delivered to. Only a convenience: checkout asks and checks again. */
const KEY = "lq:delivery-state";
const CHANGED = "lq:delivery-state-changed";

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setDeliveryState(state: string): void {
  try {
    if (state) localStorage.setItem(KEY, state);
    else localStorage.removeItem(KEY);
  } catch {
    /* private browsing: the choice just isn't remembered */
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Null on the server and until hydrated, so the prerendered page is the same for everyone. */
export function useDeliveryState(): string | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
