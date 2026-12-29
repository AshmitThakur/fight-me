import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Chat } from "./chats";
import letters from "./letters.json";
import { SITE } from "./site";

export const PICTURE = { width: 1200, height: 630 };
const BAR = 340;

type Split = { yeah: number; meh: number; nah: number };
const PARTS = [
  { key: "yeah", word: "YEAH", colour: "#ff6ba6" },
  { key: "meh", word: "MEH", colour: "#c9c3d2" },
  { key: "nah", word: "NAH", colour: "#f7c61c" },
] as const;

/**
 * The bar as one SVG. A browser picks the letter width by itself, but the tool that draws these pictures can't
 * use a variable font, so letters.json holds the outlines at six widths and we take the closest.
 */
export function barSvg(split: Split): string {
  let x = 0;
  const parts = PARTS.map(({ key, word, colour }) => {
    const width = (split[key] / 100) * PICTURE.width;
    const field = `<rect x="${x}" width="${width + 1}" height="${BAR}" fill="${colour}"/>`;
    const pad = Math.min(20, width * 0.1);
    const ideal = (width - 2 * pad) / (BAR - 40) / (word.length * 0.011);
    const shape = letters[word].reduce((best, s) => (Math.abs(s.ideal - ideal) < Math.abs(best.ideal - ideal) ? s : best));
    const scale = `translate(${x + pad} 20) scale(${(width - 2 * pad) / shape.width} ${(BAR - 40) / 1350})`;
    x += width;
    return split[key] > 4 ? `${field}<path transform="${scale}" d="${shape.path}"/>` : field;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PICTURE.width}" height="${BAR}" fill="#17141c">${parts.join("")}</svg>`;
}

async function loadFonts() {
  return [{ name: "Anybody", data: await readFile(join(process.cwd(), "src/lib/anybody-card.ttf")), weight: 800 as const }];
}

/** The picture WhatsApp, X and others show next to a link. */
export async function sharePicture(claim: string, split: Split, note: string) {
  const fonts = await loadFonts();
  const bar = `data:image/svg+xml;base64,${Buffer.from(barSvg(split)).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#17141c", color: "#f4f1f7", fontFamily: "Anybody" }}>
        <div style={{ display: "flex", padding: "44px 56px 0", fontSize: claim.length > 28 ? 66 : 78, lineHeight: 1.04 }}>{claim}</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn into a picture, not a page */}
        <img src={bar} width={PICTURE.width} height={BAR} alt="" />
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 56px 30px", fontSize: 28 }}>
          <span>{SITE.name.toLowerCase()}</span>
          <span style={{ color: "#aba4b6" }}>{note}</span>
        </div>
      </div>
    ),
    { ...PICTURE, fonts },
  );
}

/** The picture for a history group chat: its name and the first four messages, so you want to read the fifth. */
export async function chatPicture(chat: Chat) {
  const first = chat.lines.flatMap((l) => ("says" in l ? [l] : [])).slice(0, 4);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#17141c", color: "#f4f1f7", fontFamily: "Anybody", padding: "44px 56px 30px" }}>
        <div style={{ display: "flex", fontSize: chat.group.length > 24 ? 56 : 70 }}>{chat.group}</div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center" }}>
          {first.map((l, i) => {
            const mine = l.from === chat.right;
            return (
              <div key={i} style={{ display: "flex", alignSelf: mine ? "flex-end" : "flex-start", background: mine ? "#ff6ba6" : "#f7c61c", color: "#17141c", fontSize: 36, padding: "12px 28px", marginTop: 12, borderRadius: 32 }}>
                {l.says}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <span>{SITE.name.toLowerCase()}</span>
          <span style={{ color: "#aba4b6" }}>{chat.title}</span>
        </div>
      </div>
    ),
    { ...PICTURE, fonts: await loadFonts() },
  );
}

/** The icon on a phone's home screen: the two sides, half each. */
export async function appIcon(size: number) {
  const half = { flex: 1, display: "flex", alignItems: "center", justifyContent: "center" };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", color: "#17141c", fontFamily: "Anybody", fontSize: size * 0.5 }}>
        <div style={{ ...half, background: "#ff6ba6" }}>Y</div>
        <div style={{ ...half, background: "#f7c61c" }}>N</div>
      </div>
    ),
    { width: size, height: size, fonts: await loadFonts() },
  );
}
