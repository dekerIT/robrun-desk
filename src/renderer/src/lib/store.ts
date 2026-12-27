import { LEGACY_TIMER_TITLES } from "../data/catalog";
import { canonicalName } from "../data/items";

export type CityRole = "criminal" | "cop" | "civilian";

export type DeskTimer = {
  id: string;
  title: string;
  endsAt: number;
  done: boolean;
};

export type BagItem = {
  name: string;
  qty: number;
};

export type JournalEntry = {
  id: string;
  at: number;
  outcome: "escaped" | "died" | "arrested" | "left";
  loot: number;
  note: string;
};

export type DeskState = {
  serverOpenedAt: string;
  savedCash: number;
  goalId: string;
  cityStartedAt: number | null;
  cityRole: CityRole;
  timers: DeskTimer[];
  bag: BagItem[];
  checks: Record<string, boolean>;
  journal: JournalEntry[];
  alwaysOnTop: boolean;
};

const KEY = "robrun-desk-v1";

export const DEFAULT_STATE: DeskState = {
  serverOpenedAt: "",
  savedCash: 0,
  goalId: "bag",
  cityStartedAt: null,
  cityRole: "criminal",
  timers: [],
  bag: [],
  checks: {},
  journal: [],
  alwaysOnTop: false,
};

export function loadState(): DeskState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const saved = { ...DEFAULT_STATE, ...JSON.parse(raw) } as DeskState;
    return {
      ...saved,
      timers: saved.timers.map((timer) => ({
        ...timer,
        title: LEGACY_TIMER_TITLES[timer.title] ?? timer.title,
      })),
      bag: saved.bag.map((item) => ({
        ...item,
        name: canonicalName(item.name) || item.name,
      })),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: DeskState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}
