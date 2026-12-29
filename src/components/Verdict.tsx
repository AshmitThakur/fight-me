import type { ReactNode } from "react";

/** Right or wrong, big enough that you can't miss it. The word says it too, so the colour is never the only sign. */
export function Verdict({ good, children }: { good: boolean; children: ReactNode }) {
  return <span className={`display stamp inline-block -rotate-2 px-4 py-1 text-[clamp(1.6rem,3.2vw,2.5rem)] text-ink ${good ? "bg-yeah" : "bg-nah"}`}>{children}</span>;
}
