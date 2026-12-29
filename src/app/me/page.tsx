import type { Metadata } from "next";
import { YapSheet } from "@/components/YapSheet";

export const metadata: Metadata = { title: "Your level", robots: { index: false } };

export default function MePage() {
  return <YapSheet />;
}
