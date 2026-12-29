import { bingoVerdict, playBingo } from "@/lib/bingo";

/** The board fills itself in from the posts on the page. A filled square shows how many posts said it. */
export function Bingo({ posts }: { posts: { text: string }[] }) {
  const board = playBingo(posts);
  return (
    <section className="mb-14 grid items-start gap-x-16 gap-y-6 lg:grid-cols-[1fr_32rem]">
      <div>
        <h2 className="display text-[clamp(2.1rem,4.2vw,3.4rem)]">Argument bingo</h2>
        <p className="mt-4 max-w-md text-lg text-muted">Lines you find in every online argument, on every side. The filled squares really turned up in these {posts.length} posts.</p>
        <p className="mt-5 max-w-md text-xl font-semibold">{bingoVerdict(board)}</p>
      </div>
      <ul className="grid grid-cols-4 gap-1">
        {board.squares.map(({ label, count }) => (
          <li
            key={label}
            className={`flex aspect-square flex-col justify-between p-2 text-[0.7rem] sm:text-[0.9rem] font-semibold leading-tight [overflow-wrap:anywhere] sm:p-3 ${count ? "bg-text text-bg" : "bg-raised text-muted"}`}
          >
            <span>{label}</span>
            {count > 0 && <span className="self-end text-right"><span className="sr-only">said in </span>{count}<span className="sr-only">{count === 1 ? " post" : " posts"}</span></span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
