"use client";

import { useRef, useState } from "react";
import { useMood } from "@/mood";
import { useHold } from "@/lib/useHold";

export function LockedPay() {
  const { mood } = useMood();
  const [agreed, setAgreed] = useState(false);
  const [paid, setPaid] = useState(false);
  const [help, setHelp] = useState(false);
  const lockedPresses = useRef(0);

  const modelHelp = useHold(mood !== null && mood !== "away", 60_000);
  const showHelp = !agreed && (help || modelHelp);

  const pressLocked = () => {
    if (agreed || paid) return;
    lockedPresses.current += 1;
    if (lockedPresses.current >= 2) setHelp(true);
  };

  if (paid) {
    return (
      <div className="scene">
        <div className="paid">
          <div className="paid-check">
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
              <path
                d="M2.92 7.44 5.83 11.08 11.08 2.92"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2>Paid.</h2>
          <p>Your ticket is in your inbox.</p>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setPaid(false);
              setAgreed(false);
              setHelp(false);
              lockedPresses.current = 0;
            }}
          >
            Buy another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="scene">
      <div className="scene-head">
        <div className="event">Event ticket</div>
        <div className="meta">1 ticket</div>
      </div>

      <div className="summary">
        <div>
          <div>General admission</div>
          <div className="summary-sub">Maya Chen · maya@example.com</div>
        </div>
        <span>$97.54</span>
      </div>

      <div className="rule" />

      <form
        className="pay-form"
        data-help={showHelp}
        onSubmit={(event) => {
          event.preventDefault();
          if (!agreed) {
            pressLocked();
            return;
          }
          setPaid(true);
        }}
      >
        <button
          className="pay"
          type="submit"
          data-locked={!agreed}
          aria-disabled={!agreed}
        >
          Pay $97.54
        </button>

        <label className="terms">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span className="terms-box" aria-hidden="true" />
          <span>I agree to the terms of sale and the return policy</span>
        </label>
      </form>
    </div>
  );
}
