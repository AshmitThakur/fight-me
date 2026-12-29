"use client";

import { useState } from "react";

/** Opens the phone's own share menu (WhatsApp and so on). Where there isn't one, it copies the text and link. */
export function ShareButton({ text, path, label = "Share it" }: { text: string; path: string; label?: string }) {
  const [done, setDone] = useState<string | null>(null);

  async function share() {
    const url = new URL(path, location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setDone("Link copied");
    } catch (err) {
      // Closing the share menu also ends up here, and that isn't a problem.
      if (err instanceof Error && err.name !== "AbortError") setDone("Couldn't copy it");
    }
    setTimeout(() => setDone(null), 2500);
  }

  return (
    <button type="button" className="pill text-lg" onClick={share}>
      <span aria-live="polite">{done ?? label}</span>
    </button>
  );
}
