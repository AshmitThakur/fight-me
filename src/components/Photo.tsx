/* eslint-disable @next/next/no-img-element -- our photos are already small files in two sizes, so there is nothing left for Next to do */
import { PHOTOS, type PhotoId } from "@/lib/photos";

type Props = { id: PhotoId; className?: string; /** How wide it is on the page. The browser picks the small or the big file with it. */ sizes?: string; eager?: boolean; /** It repeats what the text next to it says. */ decorative?: boolean };

export function Photo({ id, className = "", sizes = "(min-width: 1024px) 50vw, 100vw", eager, decorative }: Props) {
  const { alt, width, height } = PHOTOS[id];
  return (
    <img
      src={`/photos/${id}.webp`}
      srcSet={`/photos/${id}-small.webp 420w, /photos/${id}.webp 960w`}
      sizes={sizes}
      alt={decorative ? "" : alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`bg-meh object-cover ${className}`}
    />
  );
}

/** A photo from Wikimedia Commons, passed on by our own server. See app/photo/route.ts. */
export function CommonsPhoto({ src, className = "" }: { src: string; className?: string }) {
  return <img src={`/photo?${new URLSearchParams({ src })}`} alt="" loading="lazy" decoding="async" className={`bg-meh object-cover ${className}`} />;
}
