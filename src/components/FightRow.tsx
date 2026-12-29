import { YapBar } from "./YapBar";
import { timeAgo, type Fight } from "@/lib/right-now";

export function FightRow({ fight }: { fight: Fight }) {
  return (
    <li className="border-t border-line py-6">
      <a href={fight.url} target="_blank" rel="noreferrer" className="display block text-2xl decoration-2 underline-offset-[0.18em] [overflow-wrap:anywhere] hover:underline">{fight.title}</a>
      <p className="mb-4 mt-1.5 text-muted">{fight.site}, {timeAgo(fight.postedAt)}</p>
      <YapBar fight={fight} />
    </li>
  );
}
