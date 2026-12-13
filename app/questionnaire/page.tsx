import type { Metadata } from "next";
import { Questionnaire } from "@/components/questionnaire/Questionnaire";

export const metadata: Metadata = {
  title: "دفترك",
  robots: { index: false, follow: false },
};

export default function QuestionnairePage() {
  return <Questionnaire />;
}
