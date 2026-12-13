import { categories, questionsByCategory } from "@/lib/questions/data";
import type { FlowStep, Question } from "@/types";

function buildSteps(): FlowStep[] {
  const steps: FlowStep[] = [];

  for (const category of categories) {
    steps.push({
      id: `intro-${category.id}`,
      kind: "intro",
      category,
    });

    for (const question of questionsByCategory.get(category.id) ?? []) {
      steps.push({
        id: `question-${question.number}`,
        kind: "question",
        question,
        category,
      });
    }

    if (category.intermission) {
      steps.push({
        id: `intermission-${category.id}`,
        kind: "intermission",
        category,
        message: category.intermission,
      });
    }

    if (category.id === 1) {
      steps.push({ id: "moment-flowers", kind: "moment", moment: "flowers" });
    }

    if (category.id === 2) {
      steps.push({ id: "moment-choice", kind: "moment", moment: "choice" });
    }

    if (category.id === 3) {
      steps.push({
        id: "moment-envelope",
        kind: "moment",
        moment: "envelope",
      });
    }
  }

  return steps;
}

export const flowSteps: FlowStep[] = buildSteps();

export const flowStepIndexById = new Map(
  flowSteps.map((step, index) => [step.id, index])
);

export const questionStepIndexById = new Map(
  flowSteps
    .filter((step) => step.kind === "question")
    .map((step) => [step.id, flowSteps.indexOf(step)])
);

export function stepForQuestion(question: Question): FlowStep {
  const index = questionStepIndexById.get(`question-${question.number}`);
  if (index === undefined) {
    throw new Error(`No flow step for question ${question.id}`);
  }
  return flowSteps[index];
}

export function getStepIndex(id: string): number {
  return flowStepIndexById.get(id) ?? 0;
}

export function clampStepIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.min(Math.max(Math.trunc(index), 0), flowSteps.length - 1);
}

/**
 * Finds the first question that was neither answered nor intentionally
 * skipped. Used when there is no saved position (for example on a new device
 * where only the server session is known).
 */
export function findResumeStepIndex(
  answers: Record<string, { value: unknown; skipped: boolean }>
): number {
  for (let index = 0; index < flowSteps.length; index += 1) {
    const step = flowSteps[index];
    if (step.kind !== "question") continue;
    const answer = answers[step.question.id];
    const hasValue =
      answer &&
      (answer.skipped ||
        (Array.isArray(answer.value)
          ? answer.value.length > 0
          : typeof answer.value === "string" && answer.value.trim().length > 0));
    if (!hasValue) return index;
  }
  return flowSteps.length - 1;
}
