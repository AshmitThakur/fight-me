import Link from "next/link";
import { Numbers, YeahNah } from "./YeahNah";
import { mehOf, type Debate } from "@/lib/debates";

export function DebateList({ debates }: { debates: Debate[] }) {
  return (
    <ul>
      {debates.map((d) => (
        <li key={d.slug} className="border-t border-line">
          <Link href={`/debate/${d.slug}`} className="group grid items-center gap-x-14 gap-y-4 py-6 lg:grid-cols-[5fr_7fr]">
            <span>
              <span className="display block text-[1.6rem] decoration-2 underline-offset-[0.18em] group-hover:underline">{d.claim}</span>
              <span className="mt-1 block text-muted">{d.poll.by}, {d.poll.who}, {d.poll.when}</span>
            </span>
            <span className="block">
              <YeahNah yeah={d.yeah} meh={mehOf(d)} nah={d.nah} shape={9.5} className="mb-1.5 h-14 sm:h-[4.5rem]" />
              <Numbers yeah={d.yeah} meh={mehOf(d)} nah={d.nah} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
