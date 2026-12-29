import { useId } from "react";
import { fitFont } from "./Stretch";
import { Photo } from "./Photo";
import type { PhotoId } from "@/lib/photos";

/**
 * A stretched word cut out of a photo of a crowd: the answer of the public, made of the public. The photo drifts
 * slowly behind the letters. The clip is measured in shares of the box, so it follows when the box changes size.
 */
export function CrowdWord({ word, photo, widthToHeight }: { word: string; photo: PhotoId; widthToHeight: number }) {
  const id = useId();
  const { width, weight } = fitFont(word, widthToHeight);
  return (
    <span aria-hidden="true" className="relative block size-full">
      <svg className="absolute size-0">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <text x="0" y="100" transform="scale(0.01)" textLength="100" lengthAdjust="spacingAndGlyphs" style={{ fontFamily: "var(--font-display)", fontSize: 148, fontWeight: weight, fontVariationSettings: `"wdth" ${width}` }}>{word}</text>
        </clipPath>
      </svg>
      <span className="absolute inset-0 block overflow-hidden bg-ink" style={{ clipPath: `url(#${CSS_SAFE(id)})` }}>
        <Photo id={photo} decorative eager sizes="50vw" className="drift size-full brightness-[0.62] contrast-[1.3] grayscale" />
      </span>
    </span>
  );
}

/** React's ids can hold signs that mean something else inside url(). */
const CSS_SAFE = (id: string) => id.replace(/[^\w-]/g, (c) => `\\${c}`);
