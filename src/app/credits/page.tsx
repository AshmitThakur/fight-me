import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { commonsPage, licenceUrl, PHOTO_IDS, PHOTOS } from "@/lib/photos";

export const metadata: Metadata = { title: "Photo credits", description: "Who made the photos on this site, and under which licence." };

export default function CreditsPage() {
  return (
    <div className="wrap pb-20 pt-8 sm:pt-12">
      <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">Photo credits</h1>
      <p className="mb-10 mt-4 max-w-2xl text-xl text-muted">Every photo here is real and free to use. We cut and shrank them, and put some of them in black and white. Thank you to everybody on this list.</p>
      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {PHOTO_IDS.map((id) => {
          const { alt, by, licence, file } = PHOTOS[id];
          const terms = licenceUrl(licence);
          return (
            <li key={id} className="flex gap-4">
              <Photo id={id} decorative sizes="7rem" className="size-24 shrink-0" />
              <p className="min-w-0 leading-snug">
                {alt}
                <span className="mt-1 block text-muted [overflow-wrap:anywhere]">
                  <a href={commonsPage(file)} target="_blank" rel="noreferrer" className="link inline-block py-1 text-text">{by}</a>, {terms ? <a href={terms} target="_blank" rel="noreferrer" className="link inline-block py-1">{licence}</a> : licence}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-12 max-w-2xl text-muted">The photos next to the news and on the &ldquo;On this day&rdquo; page change every day. Those have their credit beside them, or link to it.</p>
    </div>
  );
}
