"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { useMood } from "@/mood";
import { useHold } from "@/lib/useHold";

type Photo = {
  id: string;
  src: string;
  title: string;
  alt: string;
  caption: string;
  credit: string;
};

const PHOTOS: Photo[] = [
  {
    id: "climb",
    src: "/photos/stage-9.jpg",
    title: "The climb",
    alt: "Cyclists climbing through the trees",
    caption: "A group on the climb.",
    credit: "Fukumoto / Wikimedia Commons, CC BY-SA 4.0",
  },
  {
    id: "rain",
    src: "/photos/stage-10.jpg",
    title: "The rain",
    alt: "Cyclists in the rain on a wet road",
    caption: "Rain on the road.",
    credit: "Stefan Czapski / Wikimedia Commons, CC BY-SA 2.0",
  },
  {
    id: "finish",
    src: "/photos/stage-11.jpg",
    title: "The finish",
    alt: "Three cyclists sprinting at the finish",
    caption: "Three riders at the finish.",
    credit: "Sport the library / Wikimedia Commons, CC BY-SA 3.0",
  },
];

export function DeadClick() {
  const { mood, report } = useMood();
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [help, setHelp] = useState(false);
  const [open, setOpen] = useState<Photo | null>(null);

  const modelHelp = useHold(mood === "frustrated", 60_000);
  const showHelp = help || modelHelp;

  const clickCard = (photo: Photo) => {
    if (showHelp) {
      setOpen(photo);
      return;
    }

    report({ kind: "dead-click", id: photo.id });
    const next = (attempts[photo.id] ?? 0) + 1;
    setAttempts((current) => ({ ...current, [photo.id]: next }));
    if (next >= 3) setHelp(true);
  };

  if (open) {
    return (
      <div className="scene">
        <div className="photo-detail">
          <img src={open.src} alt={open.alt} />
          <div>
            <h2>{open.title}</h2>
            <p>{open.caption}</p>
            <p className="photo-credit">Photo: {open.credit}</p>
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => setOpen(null)}
          >
            Back to the gallery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="scene">
      <div className="gallery-head">
        <h2>Photos</h2>
      </div>

      <div className="gallery-grid">
        {PHOTOS.map((photo) => (
          <div
            key={photo.id}
            className="photo-card"
            data-help={showHelp}
            role={showHelp ? "button" : undefined}
            tabIndex={showHelp ? 0 : undefined}
            onClick={() => clickCard(photo)}
            onKeyDown={
              showHelp
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setOpen(photo);
                    }
                  }
                : undefined
            }
          >
            <img src={photo.src} alt={photo.alt} />
            <span className="more" aria-hidden="true">
              ⋯
            </span>
            <div className="photo-label">
              <strong>{photo.title}</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
