import type { Metadata } from "next";
import { GameStrip } from "@/components/GameStrip";
import { TimeMachine } from "@/components/TimeMachine";
import { dayNumber } from "@/lib/day";

export const metadata: Metadata = { title: "Time machine", description: "Put five strange events from history in the right place." };
export const dynamic = "force-dynamic"; // the first round is the same for everybody today

export default function TimemachinePage() {
  return <><TimeMachine day={dayNumber()} /><GameStrip current="timeline" /></>;
}
