"use client";

import { useSyncExternalStore } from "react";
import { dayNumber } from "./day";
import { load, record, START, type Happening, type Note, type Progress } from "./progress";

const KEY = "progress";
type Shown = Note & { id: number };

let progress: Progress | null = null;
let notes: Shown[] = [];
let lastId = 0;
const NO_NOTES: Shown[] = [];
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

function read(): Progress {
  if (progress) return progress;
  try {
    progress = load(localStorage.getItem(KEY));
  } catch {
    progress = START; // private windows can refuse. The game still works until the tab closes.
  }
  return progress;
}

function save(next: Progress) {
  progress = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Nothing to do: the points stay in this tab.
  }
  tell();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const otherTab = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    progress = null; // read it again
    listener();
  };
  addEventListener("storage", otherTab);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", otherTab);
  };
}

/** The player's progress. It is null on the server and for the first moment in the browser, because only this device has it. */
export const useProgress = () => useSyncExternalStore(subscribe, read, () => null);
export const useNotes = () => useSyncExternalStore(subscribe, () => notes, () => NO_NOTES);

/** Call this when the player did something. Points, quests and badges follow from it. */
export function happened(h: Happening) {
  const now = new Date();
  const result = record(read(), h, dayNumber(now), now.getHours());
  // Points from quests are in the quest's own note. Three at once is enough to read, and badges matter most.
  const order = ["badge", "level", "quest", "xp"];
  const fresh = [...result.notes].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).slice(0, 3);
  notes = [...notes, ...fresh.map((n) => ({ ...n, id: ++lastId }))].slice(-4);
  if (fresh.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) navigator.vibrate?.(fresh.some((n) => n.kind === "badge") ? [15, 60, 15] : 12);
  save(result.progress);
}

export function dismiss(id: number) {
  notes = notes.filter((n) => n.id !== id);
  tell();
}

export function startAgain() {
  save(START);
}
