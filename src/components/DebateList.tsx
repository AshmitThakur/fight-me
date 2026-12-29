import Link from "next/link";
import { DebateBar } from "./DebateBar";
import type { Debate } from "@/lib/debates";

export function DebateList({ debates }: { debates: Debate[] }) {
  return (
    <ul>
      {debates.map((d) => (
        <li key={d.slug} className="grid items-center gap-x-14 gap-y-4 border-t border-line py-6 lg:grid-cols-[5fr_7fr]">
          <div>
            <Link href={`/debate/${d.slug}`} prefetch={false} className="display block text-[1.6rem] decoration-2 underline-offset-[0.18em] hover:underline">{d.claim}</Link>
            <p className="mt-1 text-muted">{d.poll.by}, {d.poll.who}, {d.poll.when}</p>
          </div>
          <DebateBar debate={d} shape={9.5} className="h-14 sm:h-[4.5rem]" />
        </li>
      ))}
    </ul>
  );
}
