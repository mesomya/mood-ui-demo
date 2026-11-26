"use client";

import { useEffect, useState } from "react";

/**
 * Keeps a hint on screen for a short while after the reading drops, so a
 * one-frame change in the model never makes the interface flicker.
 */
export function useHold(value: boolean, ms = 2400): boolean {
  const [held, setHeld] = useState(value);

  useEffect(() => {
    if (value) {
      // The hold mirrors an external reading; this is the one state change
      // that belongs in an effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHeld(true);
      return;
    }

    const timer = window.setTimeout(() => setHeld(false), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);

  return held;
}
