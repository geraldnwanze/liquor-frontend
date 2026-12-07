"use client";

import { useLayoutEffect, useState } from "react";

/**
 * A key that changes when the page is navigated away from. Next keeps pages mounted between visits, so anything
 * secret held in a form (a password, a setup key, recovery codes) has to be thrown away on purpose.
 */
export function useResetOnLeave(): number {
  const [key, setKey] = useState(0);
  useLayoutEffect(() => () => setKey((k) => k + 1), []);
  return key;
}
