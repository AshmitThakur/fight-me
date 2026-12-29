import Link from "next/link";
import { Photo } from "@/components/Photo";

export default function NotFound() {
  return (
    <div className="wrap py-16">
      <Photo id="goalposts" eager sizes="30rem" className="aspect-[16/9] w-full max-w-md" />
      <h1 className="display mt-8 text-[clamp(2.6rem,7vw,6rem)]">The page has left the chat</h1>
      <p className="mb-7 mt-2 text-lg text-muted">The link may be wrong, or that map doesn&apos;t exist yet.</p>
      <Link href="/" className="pill pill-solid text-lg">Back to the arguing</Link>
    </div>
  );
}
