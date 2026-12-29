import type { Metadata } from "next";
import { GameStrip } from "@/components/GameStrip";
import { GuessGame } from "@/components/GuessGame";
import { dayName, dayNumber, today } from "@/lib/day";

export const metadata: Metadata = {
  title: "Guess the public",
  description: "Drag the word to guess how many people said yeah. Five real polls, a new set every day.",
};
export const dynamic = "force-dynamic"; // the server picks today's five, so an old copy would show yesterday's

export default function GuessPage() {
  return <><GuessGame day={dayNumber()} dayLabel={dayName(today())} /><GameStrip current="guess" /></>;
}
