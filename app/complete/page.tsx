import type { Metadata } from "next";
import { FinalLetter } from "@/components/final/FinalLetter";

export const metadata: Metadata = {
  title: "وصلنا للنهاية",
  robots: { index: false, follow: false },
};

export default function CompletePage() {
  return <FinalLetter />;
}
