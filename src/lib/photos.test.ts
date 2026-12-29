import { existsSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { isCommonsPhoto } from "@/app/photo/route";
import { CHATS } from "./chats";
import { LORE } from "./lore";
import { commonsPage, licenceUrl, PHOTO_IDS, PHOTOS } from "./photos";
import { BADGES, LEVELS } from "./progress";

it("has both sizes of every photo, and no file without a credit", () => {
  for (const id of PHOTO_IDS) for (const size of ["", "-small"]) expect(existsSync(`public/photos/${id}${size}.webp`), id).toBe(true);
  expect(readdirSync("public/photos")).toHaveLength(PHOTO_IDS.length * 2);
});
it("says who made each photo, what it shows and what its licence is", () => {
  for (const { alt, by, licence, file } of Object.values(PHOTOS)) {
    expect(alt.length).toBeGreaterThan(9);
    expect(by).not.toBe("");
    expect(licence === "Public domain" || licenceUrl(licence), licence).toBeTruthy();
    expect(commonsPage(file)).not.toContain(" ");
  }
});
it("links to the right licence", () => {
  expect(licenceUrl("CC BY-SA 3.0 de")).toBe("https://creativecommons.org/licenses/by-sa/3.0/de/");
  expect(licenceUrl("CC BY 2.0")).toBe("https://creativecommons.org/licenses/by/2.0/");
  expect(licenceUrl("Public domain")).toBeNull();
});
it("gives every story its own photo", () => {
  for (const list of [CHATS, LORE, BADGES]) {
    const photos = list.map((x) => x.photo);
    expect(photos.filter((p, i) => photos.indexOf(p) !== i)).toEqual([]);
  }
  expect(LEVELS).toHaveLength(10); // Emblem.tsx has ten drawings
});
it("only passes on photos from Wikimedia Commons", () => {
  expect(isCommonsPhoto("https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/330px-X.jpg")).toBe(true);
  expect(isCommonsPhoto("https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/330px-X.jpg?utm_source=x")).toBe(true);
  for (const bad of ["", "x", "http://upload.wikimedia.org/wikipedia/commons/x.jpg", "https://upload.wikimedia.org.evil.example/wikipedia/commons/x.jpg", "https://upload.wikimedia.org@evil.example/wikipedia/commons/x.jpg", "https://upload.wikimedia.org/wikipedia/commons/../en/x.jpg", "https://upload.wikimedia.org/wikipedia/en/x.jpg", "https://localhost/wikipedia/commons/x.jpg", "file:///wikipedia/commons/x.jpg"]) expect(isCommonsPhoto(bad), bad).toBe(false);
});
