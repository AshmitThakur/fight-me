import type { Metadata } from "next";
import { GameStrip } from "@/components/GameStrip";
import { LineUp } from "@/components/LineUp";
import { dayNumber } from "@/lib/day";

export const metadata: Metadata = { title: "The line-up", description: "A small argument and six suspects. Spot the bad argument." };
export const dynamic = "force-dynamic"; // the first round is the same for everybody today

export default function ThelineupPage() {
  return <><LineUp day={dayNumber()} /><GameStrip current="lineup" /></>;
}
