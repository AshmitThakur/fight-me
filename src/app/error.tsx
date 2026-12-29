"use client"; // Next.js needs error pages to run in the browser

import { useEffect } from "react";
import { Photo } from "@/components/Photo";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap py-16">
      <Photo id="duck" eager sizes="30rem" className="aspect-[16/10] w-full max-w-md" />
      <h1 className="display mt-6 text-[clamp(2.6rem,7vw,6rem)]">Mistakes were made</h1>
      <p className="mb-7 mt-2 text-lg text-muted">By us. This page couldn&apos;t load. Try again in a minute.</p>
      <button className="pill pill-solid text-lg" onClick={() => retry()}>Try again</button>
    </div>
  );
}
