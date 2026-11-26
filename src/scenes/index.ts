import type { ComponentType } from "react";
import type { Mood } from "@/mood/types";
import { DeadClick } from "./DeadClick";
import { LockedPay } from "./LockedPay";
import { LostSetting } from "./LostSetting";
import { SlowSave } from "./SlowSave";
import { WrongPassword } from "./WrongPassword";

export type SceneId =
  | "locked-pay"
  | "slow-save"
  | "dead-click"
  | "wrong-password"
  | "lost-setting";

export type Scene = {
  id: SceneId;
  number: string;
  label: string;
  caption: string;
  moodCaption?: Partial<Record<Exclude<Mood, "away" | null>, string>>;
  Component: ComponentType;
};

export const scenes: Scene[] = [
  {
    id: "locked-pay",
    number: "01",
    label: "The locked pay",
    caption: "One ticket left. The terms box is easy to miss.",
    moodCaption: {
      frustrated: "You seem stuck. The terms box is what unlocks Pay.",
      confused: "Not sure what to do? The terms box unlocks Pay.",
      lost: "The terms box is under Pay. Tick it to unlock Pay.",
    },
    Component: LockedPay,
  },
  {
    id: "slow-save",
    number: "02",
    label: "The slow save",
    caption: "The connection is bad. The save takes its time.",
    moodCaption: {
      frustrated: "You seem frustrated. The save is doing its best.",
      confused: "The save takes a few seconds. No need to click again.",
    },
    Component: SlowSave,
  },
  {
    id: "dead-click",
    number: "03",
    label: "The dead click",
    caption: "A photo looks clickable. It isn't.",
    moodCaption: {
      frustrated: "You seem frustrated. The photos open now.",
    },
    Component: DeadClick,
  },
  {
    id: "wrong-password",
    number: "04",
    label: "The wrong password",
    caption: "One wrong password. One more try.",
    moodCaption: {
      frustrated: "You seem frustrated. Show the password, or reset it.",
      confused: "Not sure which password? Show it, or reset it.",
    },
    Component: WrongPassword,
  },
  {
    id: "lost-setting",
    number: "05",
    label: "The lost setting",
    caption: "You are looking for billing. It's in here somewhere.",
    moodCaption: {
      lost: "You seem lost. Billing is under Settings › Billing.",
    },
    Component: LostSetting,
  },
];
