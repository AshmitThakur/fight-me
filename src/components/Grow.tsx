"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The first time a bar comes into view, its parts start equal and stretch to their real size. The page itself always
 * holds the real sizes, so a bar that hasn't played yet, or can't, is right and not a third each.
 */
export function Grow({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!bar.current || document.documentElement.dataset.still !== undefined || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      const parts = [...entry.target.children];
      for (const part of parts) part.animate([{ width: `${100 / parts.length}%` }, {}], { duration: 900, easing: "cubic-bezier(0.3, 1.35, 0.5, 1)" });
    }, { threshold: 0.5 });
    watcher.observe(bar.current);
    return () => watcher.disconnect();
  }, []);
  return <div ref={bar} role="img" aria-label={label} className={`flex ${className}`}>{children}</div>;
}
