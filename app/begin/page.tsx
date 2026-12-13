import type { Metadata } from "next";
import { GiftFlower } from "@/components/begin/GiftFlower";

export const metadata: Metadata = {
  title: "وردة صغيرة",
  robots: { index: false, follow: false },
};

export default function BeginPage() {
  return <GiftFlower />;
}
