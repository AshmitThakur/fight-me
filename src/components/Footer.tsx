import Link from "next/link";
import { SITE } from "@/lib/site";
import { MotionSwitch } from "./MotionSwitch";

export function Footer() {
  return (
    <footer className="wrap flex flex-wrap justify-between gap-x-16 gap-y-3 py-12">
      <p className="display max-w-md text-2xl">What people are arguing. Not what&apos;s true.</p>
      <div className="max-w-md text-muted"><p>{SITE.tagline} Posts come from Bluesky, Hacker News and Lemmy. We roast arguments, never sides, and we don&apos;t track anyone. <Link href="/about" className="link inline-block py-1 text-text">Read the house rules</Link></p><p className="mt-2 flex flex-wrap gap-x-5 text-text"><Link href="/credits" className="link py-1">Photo credits</Link><MotionSwitch words /></p></div>
    </footer>
  );
}
