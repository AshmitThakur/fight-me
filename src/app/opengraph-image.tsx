import { PICTURE, sharePicture } from "@/lib/share-picture";

export const size = PICTURE;
export const contentType = "image/png";
export const alt = "Pick a side, then meet the other one";

export default function Image() {
  return sharePicture("Pick a side. Then meet the other one.", { yeah: 46, meh: 8, nah: 46 }, "What people are arguing. Not what's true.");
}
