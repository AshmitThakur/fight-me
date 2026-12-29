import Link from "next/link";
import { SITE } from "@/lib/site";
import { LevelChip } from "./LevelBar";
import { NavLinks } from "./NavLinks";
import { ThemeSwitch } from "./ThemeSwitch";

export function Header() {
  return (
    <header className="wrap flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-8 py-3 sm:py-4">
      <Link href="/" aria-label={`${SITE.name}, home`} className="display flex shrink-0 gap-[0.16em] text-[min(1.7rem,11vw)] tracking-normal">
        <span className="[font-variation-settings:'wdth'_145]">{SITE.loud}</span>{" "}
        <span className="[font-variation-settings:'wdth'_65]">{SITE.quiet}</span>
      </Link>
      <div className="ml-auto flex min-w-0 gap-2 sm:order-last sm:ml-0"><LevelChip /><ThemeSwitch /></div>
      <nav aria-label="Main" className="flex gap-x-[clamp(1.25rem,2.6vw,2.2rem)] max-sm:hidden sm:ml-auto">
        <NavLinks />
      </nav>
    </header>
  );
}
