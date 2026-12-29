import type { Metadata } from "next";
import { GameStrip } from "@/components/GameStrip";
import { LoreGame } from "@/components/LoreGame";

export const metadata: Metadata = {
  title: "Real or cap?",
  description: "Six strange stories from political history. Some really happened. Every answer comes with its source.",
};

export default function LorePage() {
  return <><LoreGame /><GameStrip current="lore" /></>;
}
