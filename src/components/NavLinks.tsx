"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isHere, PLACES, TODAY } from "@/lib/places";

/** The menu on bigger screens. Home is the logo. */
export function NavLinks() {
  const path = usePathname();
  return PLACES.slice(1).map((place) => {
    const here = isHere(place, path);
    return <Link key={place.href} href={place.href} aria-current={here ? "page" : undefined} className={`py-2 text-lg font-semibold decoration-yeah decoration-4 underline-offset-8 hover:text-text ${here ? "text-text underline" : "text-muted"}`}>{place.name}</Link>;
  });
}

/** News, history, chats and facts are four pages, but one place. */
export function TodayTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Today" className="wrap flex flex-wrap gap-2 pt-3 sm:pt-6">
      {TODAY.map(({ href, name }) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`pill ${path === href ? "pill-solid" : "border-line"}`}>{name}</Link>)}
    </nav>
  );
}
