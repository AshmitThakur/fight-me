import type { Metadata } from "next";
import { GameStrip } from "@/components/GameStrip";
import { HigherLower } from "@/components/HigherLower";
import { dayNumber } from "@/lib/day";

export const metadata: Metadata = { title: "Higher or lower", description: "Two claims. Which one did more people agree with? One mistake ends it." };
export const dynamic = "force-dynamic"; // the first round is the same for everybody today

export default function HigherorlowerPage() {
  return <><HigherLower day={dayNumber()} /><GameStrip current="higher" /></>;
}
