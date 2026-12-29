"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isHere, PLACES } from "@/lib/places";

const ICONS: Record<string, ReactNode> = {
  "/": <path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z" />,
  "/debates": <path d="M3 5 H15 V13 H8 L4 17 V13 H3 Z M18 9 H21 V17 H20 V21 L16 17 H10" />,
  "/play": <path d="M7 8 H17 C21 8 22 18 19 18 C17 18 16 15 15 15 H9 C8 15 7 18 5 18 C2 18 3 8 7 8 Z M8 10 V13 M6.5 11.5 H9.5 M16 11.5 V11.6" />,
  "/now": <path d="M13 3 L5 14 H11 L10 21 L19 10 H13 Z" />,
};

/** On a phone the links sit at the bottom, where a thumb can reach them. Bigger screens have them in the header. */
export function TabBar() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] sm:hidden">
      <ul className="mx-auto flex max-w-lg">
        {PLACES.map((place) => {
          const { href, name } = place;
          const here = isHere(place, path);
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link href={href} aria-current={here ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold focus-visible:-outline-offset-4 ${here ? "text-text" : "text-muted"}`}>
                <span className={`flex h-8 w-14 max-w-full items-center justify-center rounded-full ${here ? "bg-yeah text-ink" : ""}`}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[href]}</svg>
                </span>
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
