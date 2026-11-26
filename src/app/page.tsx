"use client";

import { useEffect, useState } from "react";
import { MoodPill } from "@/components/MoodPill";
import { MoodProvider, useMood } from "@/mood";
import { scenes, type Scene, type SceneId } from "@/scenes";

const DEFAULT_SCENE: SceneId = "locked-pay";

function sceneFromHash(): SceneId | null {
  const hash = window.location.hash.slice(1);
  return scenes.some((scene) => scene.id === hash)
    ? (hash as SceneId)
    : null;
}

function SceneCaption({ scene }: { scene: Scene }) {
  const { mood } = useMood();
  const text =
    mood && mood !== "away"
      ? (scene.moodCaption?.[mood] ?? scene.caption)
      : scene.caption;

  return (
    <p className="caption" data-mood-ignore key={text} aria-live="polite">
      {text}
    </p>
  );
}

export default function Home() {
  const [sceneId, setSceneId] = useState<SceneId>(DEFAULT_SCENE);

  useEffect(() => {
    const next = sceneFromHash();
    if (next) {
      // The URL hash is an external store; read it once after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSceneId(next);
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      const next = sceneFromHash();
      if (next) setSceneId(next);
    };

    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const scene = scenes.find((item) => item.id === sceneId) ?? scenes[0];
  const Scene = scene.Component;

  const choose = (next: SceneId) => {
    setSceneId(next);
    window.history.replaceState(null, "", `#${next}`);
  };

  return (
    <>
      <header className="topbar" data-mood-ignore>
        <div className="wordmark">
          Mood UI<span>Use cases</span>
        </div>

        <label className="picker">
          <span className="sr-only">Choose a scene</span>
          <select
            value={sceneId}
            onChange={(event) => choose(event.target.value as SceneId)}
          >
            {scenes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.number} · {item.label}
              </option>
            ))}
          </select>
        </label>
      </header>

      <main className="main">
        <MoodProvider key={scene.id}>
          <SceneCaption scene={scene} />

          <section className="stage" aria-label={scene.label}>
            <Scene />
          </section>

          <MoodPill />
        </MoodProvider>

        <footer className="footer" data-mood-ignore>
          <span>
            Mood recognition by{" "}
            <a
              href="https://libraries.dev/mood-recognition"
              target="_blank"
              rel="noreferrer"
            >
              Jakub Antalik
            </a>
          </span>
          <span className="footer-note">
            The demo reads the pointer. Keyboard navigation works; the mood
            signal needs a mouse or trackpad.
          </span>
        </footer>
      </main>
    </>
  );
}
