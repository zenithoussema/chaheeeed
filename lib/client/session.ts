"use client";

export interface StoredSession {
  id: string;
  nickname: string;
  createdAt: string;
}

const SESSION_KEY = "alay.session.v1";
const LAST_STEP_PREFIX = "alay.lastStep.v1:";
const DRAFT_PREFIX = "alay.draft.v1:";
const SEEN_POPUPS_PREFIX = "alay.popups.v1:";
const MOMENTS_PREFIX = "alay.moments.v1:";

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function getStoredSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  const parsed = safeParse<StoredSession>(localStorage.getItem(SESSION_KEY));
  if (!parsed?.id || !uuidPattern.test(parsed.id)) return null;
  return parsed;
}

export function storeSession(session: StoredSession): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

export function getLastStep(sessionId: string): number | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(`${LAST_STEP_PREFIX}${sessionId}`);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function setLastStep(sessionId: string, index: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${LAST_STEP_PREFIX}${sessionId}`, String(index));
}

export interface LocalDraftAnswer {
  value: string | string[] | null;
  skipped: boolean;
  savedAt: number;
}

export interface LocalDraft {
  answers: Record<string, LocalDraftAnswer>;
  dirty: string[];
}

export function getDraft(sessionId: string): LocalDraft | null {
  if (typeof window === "undefined") return null;
  const parsed = safeParse<LocalDraft>(
    localStorage.getItem(`${DRAFT_PREFIX}${sessionId}`)
  );
  if (!parsed || typeof parsed !== "object" || !parsed.answers) return null;
  return {
    answers: parsed.answers,
    dirty: Array.isArray(parsed.dirty) ? parsed.dirty : [],
  };
}

export function saveDraft(sessionId: string, draft: LocalDraft): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${DRAFT_PREFIX}${sessionId}`, JSON.stringify(draft));
  } catch {
    // Storage can be full or disabled. Server autosave still works.
  }
}

export function clearDraft(sessionId: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(`${DRAFT_PREFIX}${sessionId}`);
}

export function getSeenPopups(sessionId: string): string[] {
  if (typeof window === "undefined") return [];
  const value = safeParse<string[]>(
    localStorage.getItem(`${SEEN_POPUPS_PREFIX}${sessionId}`)
  );
  return Array.isArray(value) ? value : [];
}

export function markPopupSeen(sessionId: string, popupId: string): void {
  if (typeof window === "undefined") return;
  const seen = new Set(getSeenPopups(sessionId));
  seen.add(popupId);
  localStorage.setItem(
    `${SEEN_POPUPS_PREFIX}${sessionId}`,
    JSON.stringify(Array.from(seen))
  );
}

export interface LocalMoments {
  flower?: string;
  littleChoice?: string;
}

export function getMoments(sessionId: string): LocalMoments {
  if (typeof window === "undefined") return {};
  return (
    safeParse<LocalMoments>(localStorage.getItem(`${MOMENTS_PREFIX}${sessionId}`)) ??
    {}
  );
}

export function saveMoment(
  sessionId: string,
  key: keyof LocalMoments,
  value: string
): void {
  if (typeof window === "undefined") return;
  const moments = getMoments(sessionId);
  moments[key] = value;
  localStorage.setItem(`${MOMENTS_PREFIX}${sessionId}`, JSON.stringify(moments));
}
