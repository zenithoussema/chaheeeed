import type {
  AnswerRecord,
  AnswerValue,
  ParticipantProfile,
  Submission,
} from "@/types";

interface ProfileRow {
  id: string;
  session_id: string;
  nickname: string;
  age_range: string | null;
  mood: string | null;
  social_personality: string | null;
  preferred_depth: string | null;
  created_at: string;
  updated_at: string;
}

interface SubmissionRow {
  id: string;
  session_id: string;
  completion_status: "in_progress" | "completed";
  completed_at: string | null;
  last_activity_at: string | null;
  created_at: string;
}

interface AnswerRow {
  question_id: string;
  answer_text: string | null;
  answer_json: unknown;
  is_skipped: boolean | null;
  updated_at: string | null;
}

export function mapProfile(row: ProfileRow): ParticipantProfile {
  return {
    id: row.id,
    sessionId: row.session_id,
    nickname: row.nickname,
    ageRange: row.age_range,
    mood: row.mood,
    socialPersonality: row.social_personality,
    preferredDepth: row.preferred_depth,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapSubmission(row: SubmissionRow): Submission {
  return {
    id: row.id,
    sessionId: row.session_id,
    completionStatus: row.completion_status,
    completedAt: row.completed_at,
    lastActivityAt: row.last_activity_at ?? row.created_at,
    createdAt: row.created_at,
  };
}

export function extractAnswerValue(row: AnswerRow): AnswerValue {
  if (row.is_skipped) return null;
  const json = row.answer_json;
  if (json && typeof json === "object" && "value" in json) {
    const value = (json as { value: unknown }).value;
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === "string");
    }
  }
  return row.answer_text;
}

export function mapAnswer(row: AnswerRow): AnswerRecord {
  return {
    questionId: row.question_id,
    value: extractAnswerValue(row),
    skipped: Boolean(row.is_skipped),
    updatedAt: row.updated_at ?? new Date(0).toISOString(),
  };
}
