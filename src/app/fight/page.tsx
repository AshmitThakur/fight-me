import type { Metadata } from "next";
import { FightClub } from "@/components/FightClub";
import { GameStrip } from "@/components/GameStrip";
import { dayNumber } from "@/lib/day";
import { readChallenge } from "@/lib/fight";

export const metadata: Metadata = { title: "Pick a fight", description: "Out-argue eight animals that argue like people you know. One of them beat an army." };
export const dynamic = "force-dynamic"; // the order of the lines changes every day

export default async function FightPage({ searchParams }: PageProps<"/fight">) {
  const { vs, beat } = await searchParams;
  return <><FightClub key={`${vs}${beat}`} day={dayNumber()} challenge={readChallenge(vs, beat)} /><GameStrip current="fight" /></>;
}
