export type Mood = "frustrated" | "confused" | "lost" | "away" | null;

export type FastKind = "shake" | "orbit" | "rage" | "disabled" | null;

export type MoodEvent =
  | { kind: "failure"; id?: string }
  | { kind: "dead-click"; id?: string }
  | { kind: "section"; id?: string };

export type MoodReading = {
  mood: Mood;
  reaction: number;
  score: number;
  fastKind: FastKind;
};

export type MoodContextValue = MoodReading & {
  /**
   * Facts the page already knows: a failed sign-in, a dead click, a section
   * visited. The model adds the moment; the page supplies the reason.
   */
  report: (event: MoodEvent) => void;
};
