"use client";

import { useEffect, useRef, useState } from "react";
import { useMood } from "@/mood";

type Phase = "idle" | "saving" | "saved" | "dead";

const LADDER = [
  "Saving. one moment.",
  "Still saving. we see you clicking.",
  "sir, please. the button is doing its best.",
];

const DEAD_LINE = "👊 ok, keep clicking. it's not saving anymore.";

export function SlowSave() {
  const { mood } = useMood();
  const [phase, setPhase] = useState<Phase>("idle");
  const [clicks, setClicks] = useState(0);
  const [note, setNote] = useState("");
  const timer = useRef<number | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const die = () => {
    clearTimer();
    setPhase("dead");
    setNote(DEAD_LINE);
  };

  const start = () => {
    clearTimer();
    setPhase("saving");
    setClicks(0);
    setNote(LADDER[0]);
    timer.current = window.setTimeout(() => {
      setPhase("saved");
      setNote("Saved.");
      timer.current = null;
    }, 6000);
  };

  const again = () => {
    const next = clicks + 1;
    setClicks(next);
    if (next >= 3) {
      die();
      return;
    }
    setNote(LADDER[Math.min(next, LADDER.length - 1)]);
  };

  useEffect(() => {
    if (phase === "saving" && clicks >= 1 && mood === "frustrated") {
      clearTimer();
      // The detector is an external system; this transition belongs here.
      /* eslint-disable react-hooks/set-state-in-effect */
      setPhase("dead");
      setNote(DEAD_LINE);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [mood, phase, clicks]);

  const onClick = () => {
    if (phase === "saving") {
      again();
      return;
    }
    if (phase === "idle" || phase === "saved") start();
  };

  return (
    <div className="scene">
      <div className="scene-head">
        <div className="event">Billing address</div>
        <div className="meta">Secure checkout</div>
      </div>

      <div className="rule" />

      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault();
          if (phase === "idle" || phase === "saved") start();
        }}
      >
        <div className="field">
          <label htmlFor="save-name">Name</label>
          <input id="save-name" defaultValue="Maya Chen" />
        </div>

        <div className="field">
          <label htmlFor="save-address">Address</label>
          <input id="save-address" defaultValue="12 Market Street" />
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="save-city">City</label>
            <input id="save-city" defaultValue="London" />
          </div>
          <div className="field">
            <label htmlFor="save-postal">Postal code</label>
            <input id="save-postal" defaultValue="E1 6AN" />
          </div>
        </div>

        <div className="save-actions">
          <button
            type="button"
            className="primary"
            data-phase={phase}
            disabled={phase === "dead"}
            onClick={onClick}
          >
            {phase === "saving" && <span className="spinner" aria-hidden="true" />}
            {phase === "saving"
              ? "Saving"
              : phase === "dead"
                ? "Not saving"
                : phase === "saved"
                  ? "Saved"
                  : "Save"}
          </button>

          <p className="note" data-dead={phase === "dead"} aria-live="polite">
            {note}
          </p>

          {phase === "dead" && (
            <button type="button" className="text-link" onClick={start}>
              Try again
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
