import { z } from "zod";
import type { AnswerValue, Question } from "@/types";

export const ageRangeValues = [
  "أقل من 16",
  "16–17",
  "18–20",
  "أكبر من 20",
  "أفضل عدم الإجابة",
] as const;

export const moodValues = [
  "هادئة",
  "مرحة ومليئة بالطاقة",
  "يتغير حسب اليوم",
  "غامضة بعض الشيء",
] as const;

export const socialPersonalityValues = [
  "أستمع أكثر مما أتكلم",
  "أبدأ الحديث وأصنع الأجواء",
  "يعتمد على الأشخاص الموجودين",
  "أفضل الهدوء",
] as const;

export const preferredDepthValues = [
  "أسئلة خفيفة وممتعة",
  "أسئلة عميقة",
  "خليط من الاثنين",
] as const;

const optionalChoice = (values: readonly string[], label: string) =>
  z
    .string()
    .max(80)
    .optional()
    .nullable()
    .refine((value) => !value || values.includes(value), {
      message: `اختاري ${label} من الخيارات المتاحة.`,
    });

export const registrationSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(1, "اكتبي اسماً نحب نناديكِ به.")
    .max(60, "الاسم طويل شوي، خليه أقصر من ٦٠ حرفاً."),
  ageRange: optionalChoice(ageRangeValues, "فئة عمرية"),
  mood: optionalChoice(moodValues, "مزاجاً"),
  socialPersonality: optionalChoice(socialPersonalityValues, "طريقة"),
  preferredDepth: optionalChoice(preferredDepthValues, "نوع أسئلة"),
});

export type RegistrationFormValues = z.input<typeof registrationSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("اكتبي بريداً إلكترونياً صحيحاً."),
  password: z.string().min(1, "اكتبي كلمة المرور."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const sessionIdSchema = z
  .string()
  .uuid("جلسة غير صحيحة.");

export const completeSessionSchema = z.object({
  sessionId: sessionIdSchema,
});

export const answerPayloadSchema = z.object({
  questionId: z
    .string()
    .regex(/^q(?:[1-9]|1[0-9]|2[0-5])$/, "سؤال غير معروف."),
  value: z.union([
    z.string().max(4000, "الإجابة طويلة جداً."),
    z.array(z.string().max(400, "أحد الخيارات طويلة جداً.")).max(12),
    z.null(),
  ]),
  skipped: z.boolean().default(false),
});

export type AnswerPayload = z.infer<typeof answerPayloadSchema>;

const MAX_TEXT = 2000;
const MAX_SHORT = 160;

function clean(value: string): string {
  return value
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export function sanitizeAnswerValue(value: AnswerValue): AnswerValue {
  if (value === null) return null;
  if (Array.isArray(value)) {
    return value.map((item) => clean(item)).filter(Boolean);
  }
  return clean(value);
}

export function validateAnswerForQuestion(
  question: Question,
  value: AnswerValue
): { ok: true; value: AnswerValue } | { ok: false; message: string } {
  const sanitized = sanitizeAnswerValue(value);

  if (sanitized === null) {
    return { ok: true, value: null };
  }

  if (question.type === "short_text" || question.type === "long_text") {
    if (typeof sanitized !== "string") {
      return { ok: false, message: "هذا السؤال يتطلب إجابة نصية." };
    }
    if (!sanitized) return { ok: true, value: null };
    const limit = question.type === "short_text" ? MAX_SHORT : MAX_TEXT;
    if (sanitized.length > limit) {
      return {
        ok: false,
        message: `الإجابة طويلة جداً (الحد ${limit} حرفاً).`,
      };
    }
    return { ok: true, value: sanitized };
  }

  if (question.type === "multiple") {
    if (!Array.isArray(sanitized)) {
      return { ok: false, message: "هذا السؤال يقبل أكثر من اختيار." };
    }
    const options = question.options ?? [];
    const unique = Array.from(new Set(sanitized.map((item) => item.trim())));
    const filtered = unique.filter(Boolean);
    if (filtered.length === 0) return { ok: true, value: [] };
    if (filtered.length > 12) {
      return { ok: false, message: "عدد الاختيارات كبير جداً." };
    }
    for (const item of filtered) {
      if (item.length > MAX_SHORT) {
        return { ok: false, message: "أحد الاختيارات طويلة جداً." };
      }
      if (!options.includes(item) && !question.allowCustom) {
        return { ok: false, message: "هذا الخيار غير متاح لهذا السؤال." };
      }
    }
    return { ok: true, value: filtered };
  }

  // single / yes_no / optional_custom
  if (Array.isArray(sanitized)) {
    return { ok: false, message: "هذا السؤال يقبل اختياراً واحداً." };
  }
  if (!sanitized) return { ok: true, value: null };

  const options =
    question.type === "yes_no" ? ["نعم", "لا"] : question.options ?? [];
  if (!options.includes(sanitized) && !question.allowCustom) {
    return { ok: false, message: "هذا الخيار غير متاح لهذا السؤال." };
  }
  if (sanitized.length > MAX_SHORT) {
    return { ok: false, message: "الإجابة طويلة جداً." };
  }
  return { ok: true, value: sanitized };
}

export function toAnswerText(
  question: Question,
  value: AnswerValue
): string | null {
  if (value === null) return null;
  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    return value.join(" • ");
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed;
}
