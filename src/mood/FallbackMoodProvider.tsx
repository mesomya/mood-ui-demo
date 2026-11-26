"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { FastKind, Mood, MoodContextValue, MoodEvent } from "./types";

const MoodContext = createContext<MoodContextValue | null>(null);

type Signal = {
  mood: Exclude<Mood, "away" | null>;
  score: number;
  fastKind: FastKind;
  at: number;
};

const HOLD_MS = 1300;
const DECAY_MS = 1900;
const TICK_MS = 100;

/**
 * A local stand-in for the Mood recognition kit. It reads the same kinds of
 * behaviour (disabled presses, rage clicks, shaking, circling, returning to
 * sections) and exposes the same shape as the real provider. Scenes never
 * know which detector is running.
 */
export function FallbackMoodProvider({ children }: { children: ReactNode }) {
  const [reading, setReading] = useState<{
    mood: Mood;
    reaction: number;
    score: number;
    fastKind: FastKind;
  }>({ mood: null, reaction: 0, score: 0, fastKind: null });

  const signals = useRef<Signal[]>([]);
  const away = useRef(false);
  const failures = useRef<Map<string, number>>(new Map());
  const deadClicks = useRef<Map<string, number>>(new Map());
  const sections = useRef<Set<string>>(new Set());
  const scrollReversals = useRef<number[]>([]);
  const pointerTrail = useRef<{ x: number; y: number; t: number }[]>([]);
  const clickTrail = useRef<{ x: number; y: number; t: number }[]>([]);
  const lastShake = useRef(0);
  const lastOrbit = useRef(0);
  const lastScrollY = useRef(0);
  const lastScrollDir = useRef(0);
  const lastClickAt = useRef(0);
  const lastWander = useRef(0);
  const wanderTrail = useRef<{ x: number; y: number; t: number }[]>([]);
  const hoverTarget = useRef<Element | null>(null);
  const hoverOrigin = useRef<{ x: number; y: number } | null>(null);
  const hoverPath = useRef(0);
  const hoverStart = useRef(0);

  const push = useCallback(
    (mood: Signal["mood"], score: number, fastKind: FastKind) => {
      signals.current.push({
        mood,
        score,
        fastKind,
        at: performance.now(),
      });
      signals.current = signals.current.slice(-8);
    },
    [],
  );

  const report = useCallback(
    (event: MoodEvent) => {
      if (event.kind === "failure") {
        const key = event.id ?? "failure";
        const count = (failures.current.get(key) ?? 0) + 1;
        failures.current.set(key, count);
        if (count >= 2) push("frustrated", 0.72, null);
      }

      if (event.kind === "dead-click") {
        const key = event.id ?? "dead";
        const count = (deadClicks.current.get(key) ?? 0) + 1;
        deadClicks.current.set(key, count);
        if (count >= 3) push("frustrated", 0.9, "rage");
      }

      if (event.kind === "section" && event.id) {
        sections.current.add(event.id);
        if (sections.current.size >= 3) push("lost", 0.74, null);
      }
    },
    [push],
  );

  useEffect(() => {
    const ignored = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("[data-mood-ignore]"));

    const onPointerMove = (event: PointerEvent) => {
      if (ignored(event.target)) return;

      const now = performance.now();
      const trail = pointerTrail.current;
      trail.push({ x: event.clientX, y: event.clientY, t: now });
      while (trail.length && now - trail[0].t > 1600) trail.shift();

      const recent = trail.filter((point) => now - point.t < 720);
      if (recent.length < 8) return;

      let path = 0;
      for (let i = 1; i < recent.length; i += 1) {
        path += Math.hypot(
          recent[i].x - recent[i - 1].x,
          recent[i].y - recent[i - 1].y,
        );
      }

      if (now - lastShake.current > 1500) {
        let flips = 0;
        let direction = 0;
        for (let i = 1; i < recent.length; i += 1) {
          const dx = recent[i].x - recent[i - 1].x;
          const sign = Math.sign(dx);
          if (sign !== 0) {
            if (direction !== 0 && sign !== direction) flips += 1;
            direction = sign;
          }
        }
        if (flips >= 8 && path > 320) {
          lastShake.current = now;
          push("frustrated", 0.84, "shake");
          return;
        }
      }

      if (now - lastOrbit.current > 2300 && recent.length > 14) {
        const xs = recent.map((point) => point.x);
        const ys = recent.map((point) => point.y);
        const width = Math.max(...xs) - Math.min(...xs);
        const height = Math.max(...ys) - Math.min(...ys);
        if (width < 130 && height < 130 && path > 360) {
          lastOrbit.current = now;
          push("confused", 0.72, "orbit");
        }
      }

      const hovered = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("button, a, input, select, textarea, label, [role='button']");

      if (hovered && !ignored(hovered)) {
        if (hoverTarget.current !== hovered) {
          hoverTarget.current = hovered;
          hoverOrigin.current = { x: event.clientX, y: event.clientY };
          hoverPath.current = 0;
          hoverStart.current = now;
        } else if (hoverOrigin.current) {
          const distance = Math.hypot(
            event.clientX - hoverOrigin.current.x,
            event.clientY - hoverOrigin.current.y,
          );

          if (distance > 90) {
            hoverOrigin.current = { x: event.clientX, y: event.clientY };
            hoverPath.current = 0;
            hoverStart.current = now;
          } else {
            const previous = trail[trail.length - 2];
            if (previous) {
              hoverPath.current += Math.hypot(
                event.clientX - previous.x,
                event.clientY - previous.y,
              );
            }

            if (
              now - hoverStart.current > 1200 &&
              hoverPath.current > 160 &&
              now - lastOrbit.current > 3500
            ) {
              lastOrbit.current = now;
              hoverOrigin.current = { x: event.clientX, y: event.clientY };
              hoverPath.current = 0;
              hoverStart.current = now;
              push("confused", 0.68, "orbit");
            }
          }
        }
      } else {
        hoverTarget.current = null;
        hoverOrigin.current = null;
        hoverPath.current = 0;
      }

      const wander = wanderTrail.current;
      wander.push({ x: event.clientX, y: event.clientY, t: now });
      while (wander.length && now - wander[0].t > 8000) wander.shift();

      if (
        now - lastWander.current > 6000 &&
        now - lastClickAt.current > 8000 &&
        wander.length > 40
      ) {
        let distance = 0;
        let flips = 0;
        let lastDx = 0;
        const cells = new Map<string, number>();

        for (let i = 0; i < wander.length; i += 1) {
          if (i > 0) {
            const dx = wander[i].x - wander[i - 1].x;
            distance += Math.hypot(dx, wander[i].y - wander[i - 1].y);
            const sign = Math.sign(dx);
            if (sign !== 0) {
              if (lastDx !== 0 && sign !== lastDx) flips += 1;
              lastDx = sign;
            }
          }

          const key = `${Math.floor(wander[i].x / 90)}:${Math.floor(
            wander[i].y / 90,
          )}`;
          cells.set(key, (cells.get(key) ?? 0) + 1);
        }

        let revisits = 0;
        cells.forEach((count) => {
          if (count >= 3) revisits += 1;
        });

        if (distance > 1200 && flips >= 10 && revisits >= 3) {
          lastWander.current = now;
          push("lost", 0.62, null);
        }
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (ignored(event.target)) return;

      const now = performance.now();
      lastClickAt.current = now;
      hoverTarget.current = null;
      hoverOrigin.current = null;
      hoverPath.current = 0;
      const under = document.elementFromPoint(event.clientX, event.clientY);
      const blocked = under?.closest(
        "button:disabled, [aria-disabled='true'], [data-disabled='true']",
      );

      if (blocked) {
        push("frustrated", 0.96, "disabled");
        return;
      }

      const trail = clickTrail.current;
      trail.push({ x: event.clientX, y: event.clientY, t: now });
      while (trail.length && now - trail[0].t > 1200) trail.shift();

      if (trail.length >= 3) {
        const first = trail[trail.length - 3];
        const distance = Math.hypot(
          event.clientX - first.x,
          event.clientY - first.y,
        );
        if (distance < 30) push("frustrated", 0.9, "rage");
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const direction = Math.sign(y - lastScrollY.current);
      if (
        direction !== 0 &&
        lastScrollDir.current !== 0 &&
        direction !== lastScrollDir.current
      ) {
        const now = performance.now();
        scrollReversals.current.push(now);
        scrollReversals.current = scrollReversals.current.filter(
          (time) => now - time < 4000,
        );
        if (scrollReversals.current.length >= 3) push("lost", 0.66, null);
      }
      if (direction !== 0) lastScrollDir.current = direction;
      lastScrollY.current = y;
    };

    const onVisibility = () => {
      const hidden = document.visibilityState === "hidden";
      const wasAway = away.current;
      away.current = hidden;

      if (hidden) {
        setReading({
          mood: "away",
          reaction: 0,
          score: 0.2,
          fastKind: null,
        });
      } else if (wasAway) {
        setReading({ mood: null, reaction: 0, score: 0, fastKind: null });
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const timer = window.setInterval(() => {
      if (away.current) return;

      const now = performance.now();
      signals.current = signals.current.filter(
        (signal) => now - signal.at < HOLD_MS + DECAY_MS,
      );
      const signal = signals.current[signals.current.length - 1];

      if (!signal) {
        setReading((previous) =>
          previous.mood === null
            ? previous
            : { mood: null, reaction: 0, score: 0, fastKind: null },
        );
        return;
      }

      const age = now - signal.at;
      const strength =
        age < HOLD_MS
          ? 1
          : Math.max(0, 1 - (age - HOLD_MS) / DECAY_MS);
      const next = {
        mood: signal.mood,
        reaction: Math.round(signal.score * strength * 100) / 100,
        score: signal.score,
        fastKind: age < HOLD_MS ? signal.fastKind : null,
      };

      setReading((previous) =>
        previous.mood === next.mood &&
        previous.reaction === next.reaction &&
        previous.score === next.score &&
        previous.fastKind === next.fastKind
          ? previous
          : next,
      );
    }, TICK_MS);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(timer);
    };
  }, [push]);

  const value: MoodContextValue = { ...reading, report };

  return (
    <MoodContext.Provider value={value}>
      <div
        className="mood-scope"
        style={{ "--mood": reading.reaction } as CSSProperties}
      >
        {children}
      </div>
    </MoodContext.Provider>
  );
}

export function useMood(): MoodContextValue {
  const context = useContext(MoodContext);
  if (!context) {
    throw new Error("useMood must be used inside a MoodProvider");
  }
  return context;
}
