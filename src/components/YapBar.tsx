import { Stretch } from "./Stretch";
import { yapShare, type Fight } from "@/lib/right-now";

/** Comments against likes, drawn as words like everything else here. The numbers are written underneath. */
export function YapBar({ fight, shape = 9, className = "h-14" }: { fight: Fight; shape?: number; className?: string }) {
  const yap = Math.round(yapShare(fight) * 100);
  return (
    <div>
      <div aria-hidden="true" className={`flex ${className}`}>
        <div className="h-full min-w-0 overflow-hidden bg-text p-[1.1%]" style={{ width: `${yap}%` }}>
          <Stretch word="YAP" widthToHeight={(yap / 100) * shape} fill="var(--bg)" />
        </div>
        <div className="h-full min-w-0 overflow-hidden bg-meh p-[1.1%]" style={{ width: `${100 - yap}%` }}>
          {yap < 95 && <Stretch word="LIKE" widthToHeight={((100 - yap) / 100) * shape} />}
        </div>
      </div>
      <p className="mt-1.5 flex justify-between text-sm text-muted">
        <span>{fight.comments.toLocaleString("en-IN")} comments</span>
        <span>{fight.likes.toLocaleString("en-IN")} likes</span>
      </p>
    </div>
  );
}
