import type { Metadata } from "next";
import { GameStrip } from "@/components/GameStrip";
import { ModGame } from "@/components/ModGame";
import { dayNumber } from "@/lib/day";

export const metadata: Metadata = { title: "Mod for a minute", description: "Comments pour in. Delete the bad arguments and leave the fair ones. Three mistakes and you're fired." };
export const dynamic = "force-dynamic"; // the first shift of the day is the same for everybody

export default function ModPage() {
  return <><ModGame day={dayNumber()} /><GameStrip current="mod" /></>;
}
