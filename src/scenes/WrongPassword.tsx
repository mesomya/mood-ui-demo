"use client";

import { useState } from "react";
import { useMood } from "@/mood";
import { useHold } from "@/lib/useHold";

const CORRECT = "demo2026";

export function WrongPassword() {
  const { mood, report } = useMood();
  const [password, setPassword] = useState("demo2025");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [caps, setCaps] = useState(false);
  const [reset, setReset] = useState(false);
  const [done, setDone] = useState(false);

  const modelHelp = useHold(
    mood === "frustrated" || mood === "confused",
    60_000,
  );
  const showHelp = modelHelp;

  if (reset) {
    return (
      <div className="scene">
        <div className="login">
          <div className="done">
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
            <h2>Check your inbox.</h2>
            <p>We sent a reset link to maya@example.com.</p>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setReset(false);
                setError("");
              }}
            >
              Back to sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="scene">
        <div className="login">
          <div className="done">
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
            <h2>You&apos;re in.</h2>
            <p>Choose a new seat for your booking.</p>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setDone(false);
                setError("");
                setPassword("demo2025");
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scene">
      <div className="login">
        <h2 className="login-head">Sign in</h2>
        <p className="login-sub">to manage your booking</p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (password === CORRECT) {
              setDone(true);
              setError("");
              return;
            }

            setError("That password doesn't match.");
            report({ kind: "failure", id: "login" });
          }}
        >
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              defaultValue="maya@example.com"
              autoComplete="username"
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type={show ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={(event) => setCaps(event.getModifierState("CapsLock"))}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="primary" type="submit">
            Sign in
          </button>

          {showHelp && (
            <div className="help-row" data-mood-ignore>
              <button type="button" onClick={() => setShow((value) => !value)}>
                {show ? "Hide password" : "Show password"}
              </button>
              <button type="button" onClick={() => setReset(true)}>
                Reset password
              </button>
            </div>
          )}

          {showHelp && caps && <p className="caps">Caps Lock is on.</p>}
        </form>
      </div>
    </div>
  );
}
