"use client";

import Link from "next/link";
import { Photo } from "./Photo";
import { GAMES } from "@/lib/arcade";
import { useProgress } from "@/lib/use-progress";

const COLOURS = ["bg-yeah", "bg-nah", "bg-[#cfc8da]"];

export function GameList() {
  const best = useProgress()?.best;
  return (
    <ul className="grid text-ink sm:grid-cols-2 lg:grid-cols-12">
      {GAMES.map((g, i) => {
        const score = best?.[g.id];
        return (
          <li key={g.id} className={i === 0 ? "sm:col-span-2 lg:col-span-12" : i < 3 ? "lg:col-span-6" : "lg:col-span-3"}>
            <Link href={g.href} className={`group flex h-full ${i === 0 ? "flex-col" : "sm:flex-col"} focus-visible:-outline-offset-8 focus-visible:outline-ink ${COLOURS[i % 3]}`}>
              <span className={`block overflow-hidden ${i === 0 ? "" : "max-sm:w-[38%] max-sm:shrink-0"}`}><Photo id={g.photo} decorative sizes="(min-width: 1024px) 50vw, 100vw" className={`w-full ${i === 0 ? "aspect-[16/9] object-[50%_30%] lg:aspect-[16/5]" : "slide max-sm:h-full sm:aspect-[16/8]"} transition-transform duration-500 group-hover:scale-[1.06]`} /></span>
              <span className="flex flex-1 flex-col px-[clamp(1.25rem,3vw,2.5rem)] py-5 sm:py-6">
                <span className="display block text-[clamp(1.7rem,3.2vw,2.7rem)] decoration-4 underline-offset-[0.16em] group-hover:underline">{g.name}</span>
                <span className="mt-1.5 block text-lg leading-snug">{g.line}</span>
                <span className="mt-auto block pt-3 font-semibold">{score === undefined ? "Not played yet" : `Your best: ${g.best(score)}`}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
