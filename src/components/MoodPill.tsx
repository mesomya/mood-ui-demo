"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useMood } from "@/mood";

const COARSE_QUERY = "(pointer: coarse)";

function subscribeCoarse(callback: () => void) {
  const query = window.matchMedia(COARSE_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getCoarse() {
  return window.matchMedia(COARSE_QUERY).matches;
}

function getCoarseOnServer() {
  return false;
}

/**
 * A small, quiet read-out of what the page is reading. It only appears when
 * something is actually detected, so the calm screen stays empty. Click it to
 * put it away. On touch devices it explains why nothing is being read.
 */
export function MoodPill() {
  const { mood, score } = useMood();
  const [dismissed, setDismissed] = useState(false);
  const coarse = useSyncExternalStore(
    subscribeCoarse,
    getCoarse,
    getCoarseOnServer,
  );

  useEffect(() => {
    // A new reading should be visible even if the last one was dismissed.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDismissed(false);
  }, [mood]);

  const label =
    mood === "frustrated" || mood === "confused" || mood === "lost"
      ? `${mood.toUpperCase()}-${score.toFixed(2)}`
      : "";
  const hint = !label && coarse ? "TOUCH · TRY DESKTOP" : "";
  const text = label || hint;
  const visible = text !== "" && !dismissed;
  const accessibleLabel = !visible
    ? undefined
    : label
      ? `Dismiss mood reading: ${label}`
      : "Touch input is limited. Try this demo on a desktop.";

  return (
    <button
      type="button"
      className="mood-pill"
      data-on={visible}
      data-hint={!label && hint !== ""}
      data-mood-ignore
      aria-label={accessibleLabel}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      title={visible ? "Dismiss" : undefined}
      onClick={() => setDismissed(true)}
    >
      <span className="mood-pill-mark" />
      <span>{text}</span>
    </button>
  );
}
