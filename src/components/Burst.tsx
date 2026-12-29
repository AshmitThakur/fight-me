import type { CSSProperties } from "react";

/** Small copies of a word that fly out from where you pressed. Give it a new `key` to play it again. */
export function Burst({ word, x, y }: { word: string; x: number; y: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none fixed z-40" style={{ left: x, top: y }}>
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.2;
        const far = 90 + ((i * 53) % 110);
        return <span key={i} className="burst display absolute rounded bg-ink px-1.5 text-white" style={{ fontSize: 12 + ((i * 7) % 14), "--x": `${Math.cos(angle) * far}px`, "--y": `${Math.sin(angle) * far}px`, "--turn": `${((i * 97) % 240) - 120}deg` } as CSSProperties}>{word}</span>;
      })}
    </span>
  );
}
