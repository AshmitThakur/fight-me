import { Photo } from "@/components/Photo";
import { TopicForm } from "@/components/TopicForm";

export default function NoMap() {
  return (
    <div className="wrap pb-24 pt-8 sm:pt-12">
      <Photo id="audience" eager sizes="40rem" className="aspect-[2/1] w-full max-w-xl" />
      <h1 className="display mb-4 mt-8 text-[clamp(2.6rem,7vw,6rem)]">Nobody made this map yet</h1>
      <p className="mb-7 text-lg text-muted">You could be the first.</p>
      <div className="max-w-3xl"><TopicForm /></div>
    </div>
  );
}
