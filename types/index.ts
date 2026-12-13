export type QuestionType =
  | "single"
  | "multiple"
  | "short_text"
  | "long_text"
  | "yes_no"
  | "optional_custom";

export type AnswerValue = string | string[] | null;

export interface Question {
  id: string;
  number: number;
  categoryId: number;
  text: string;
  type: QuestionType;
  options?: string[];
  allowCustom?: boolean;
  optional?: boolean;
  placeholder?: string;
  helper?: string;
}

export interface Category {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  emoji: string;
  intro: string;
  /** Shown after the questions of this category. */
  intermission?: string;
  /** The whole category can be skipped (part 2 — the personal one). */
  skippable?: boolean;
}

export interface AnswerRecord {
  questionId: string;
  value: AnswerValue;
  skipped: boolean;
  updatedAt: string;
}

export interface ParticipantProfile {
  id: string;
  sessionId: string;
  nickname: string;
  ageRange: string | null;
  mood: string | null;
  socialPersonality: string | null;
  preferredDepth: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  sessionId: string;
  completionStatus: "in_progress" | "completed";
  completedAt: string | null;
  lastActivityAt: string;
  createdAt: string;
}

export interface SessionPayload {
  profile: ParticipantProfile;
  submission: Submission;
  answers: AnswerRecord[];
}

export interface RegistrationInput {
  nickname: string;
  ageRange?: string | null;
  mood?: string | null;
  socialPersonality?: string | null;
  preferredDepth?: string | null;
}

export interface ParticipantOverviewRow {
  session_id: string;
  nickname: string;
  age_range: string | null;
  mood: string | null;
  social_personality: string | null;
  preferred_depth: string | null;
  created_at: string;
  updated_at: string;
  completion_status: "in_progress" | "completed";
  completed_at: string | null;
  last_activity_at: string;
  answered_count: number;
  skipped_count: number;
  total_answers: number;
}

export type FlowStep =
  | {
      id: string;
      kind: "intro";
      category: Category;
    }
  | {
      id: string;
      kind: "question";
      question: Question;
      category: Category;
    }
  | {
      id: string;
      kind: "intermission";
      category: Category;
      message: string;
    }
  | {
      id: string;
      kind: "moment";
      moment: "flowers" | "choice" | "envelope";
    };
