import { hasAi } from "@/lib/ai/has-ai";

/** A plain form, so it works before any JavaScript has loaded. It never promises a map that nobody can make. */
export function TopicForm({ topic, action = hasAi() ? "/map/new" : "/posts", button = hasAi() ? "Show me both sides" : "Show me the posts" }: { topic?: string; action?: string; button?: string }) {
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <label htmlFor="topic" className="sr-only">Topic</label>
      <input
        id="topic"
        name="topic"
        type="search"
        defaultValue={topic}
        required
        minLength={2}
        maxLength={80}
        placeholder="tipping, nuclear power, AI art..."
        className="min-h-14 min-w-0 flex-[999_1_14rem] rounded-full border border-muted bg-raised px-6 text-lg placeholder:text-muted"
      />
      <button className="pill pill-solid min-h-14 flex-auto justify-center px-7 text-lg">{button}</button>
    </form>
  );
}
