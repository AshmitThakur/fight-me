const between = (low: number, high: number, n: number) => Math.round(Math.min(high, Math.max(low, n)));

/**
 * Picks the font settings that suit the box. The font can go from half as wide to one and a half times as wide,
 * and a letter at width 100 is about 1.1 times as wide as it is tall. Squeezed words also get thinner strokes,
 * or the gaps inside the letters would close up.
 */
export function fitFont(word: string, widthToHeight: number): { width: number; weight: number } {
  const ideal = widthToHeight / (word.length * 0.011);
  return { width: between(50, 150, ideal), weight: between(400, 900, 330 + ideal * 7) };
}

/**
 * A word that fills its box exactly, however the box is shaped. The font does most of the stretching, so the
 * letters stay well drawn, and the SVG pulls them the last bit to the edges.
 */
export function Stretch({ word, widthToHeight, fill = "#17141c" }: { word: string; widthToHeight: number; fill?: string }) {
  const { width, weight } = fitFont(word, widthToHeight);
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="block size-full overflow-visible">
      <text
        x="0"
        y="100"
        textLength="100"
        lengthAdjust="spacingAndGlyphs"
        fill={fill}
        // 148 makes a capital letter exactly 100 tall in this font.
        style={{ fontFamily: "var(--font-display)", fontSize: 148, fontWeight: weight, fontVariationSettings: `"wdth" ${width}` }}
      >
        {word}
      </text>
    </svg>
  );
}
