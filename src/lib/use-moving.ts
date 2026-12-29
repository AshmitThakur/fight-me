"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

/** One switch for everything that moves by itself. The CSS reads data-still on <html>, and the scripts read it here. */
const KEY = "still";
const CHANGED = "still-changed";
export const isMoving = () => document.documentElement.dataset.still === undefined && !matchMedia("(prefers-reduced-motion: reduce)").matches;

function subscribe(listener: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  addEventListener(CHANGED, listener);
  query.addEventListener("change", listener);
  return () => {
    removeEventListener(CHANGED, listener);
    query.removeEventListener("change", listener);
  };
}

export const useMoving = () => useSyncExternalStore(subscribe, isMoving, () => false);

export function setMoving(moving: boolean) {
  const root = document.documentElement;
  if (moving) delete root.dataset.still;
  else root.dataset.still = "";
  try {
    if (moving) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "1");
  } catch {
    // Private windows can refuse. It still works for this visit.
  }
  dispatchEvent(new Event(CHANGED));
}

/** True while any part of the element is on the screen, so nothing uses the battery where nobody sees it. */
export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [ref]);
  return seen;
}
