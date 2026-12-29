import Link from "next/link";
import { SITE } from "@/lib/site";
import { LevelChip } from "./LevelBar";
import { ThemeSwitch } from "./ThemeSwitch";

const LINKS = [
  ["/debates", "Debates"],
  ["/now", "Right now"],
  ["/today", "On this day"],
  ["/play", "Play"],
];

export function Header() {
  return (
    <header className="wrap flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-8 py-3 sm:py-4">
      <Link href="/" aria-label={`${SITE.name}, home`} className="display flex shrink-0 gap-[0.16em] text-[min(1.7rem,11vw)] tracking-normal">
        <span className="[font-variation-settings:'wdth'_145]">{SITE.loud}</span>{" "}
        <span className="[font-variation-settings:'wdth'_65]">{SITE.quiet}</span>
      </Link>
      <div className="ml-auto flex min-w-0 gap-2 sm:order-last lg:ml-0"><LevelChip /><ThemeSwitch /></div>
      <nav aria-label="Main" className="flex gap-x-[clamp(1rem,2.2vw,1.5rem)] max-sm:hidden sm:ml-auto max-lg:order-last max-lg:w-full">
        {LINKS.map(([href, name]) => (
          <Link key={href} href={href} className="py-2 font-medium text-muted hover:text-text">{name}</Link>
        ))}
      </nav>
    </header>
  );
}
