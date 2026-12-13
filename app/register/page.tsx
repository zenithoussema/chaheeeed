import type { Metadata } from "next";
import { RegistrationFlow } from "@/components/registration/RegistrationFlow";

export const metadata: Metadata = {
  title: "قبل ما نبدأ",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return <RegistrationFlow />;
}
