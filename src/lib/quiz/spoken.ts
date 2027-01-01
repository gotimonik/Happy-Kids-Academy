import type { QuizQuestion } from "@/types/quiz";

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** What kind of thing the question card is showing, which decides the line of help text above it. */
export function promptKind(question: QuizQuestion): "picture" | "symbol" | "text" {
  if (question.promptColor) return "text";
  if (question.promptImage || !LETTER_OR_DIGIT.test(question.prompt)) return "picture";
  return question.isItem ? "symbol" : "text";
}

/** Turns "3 × 4 = ?" or "1, 2, __, 4" into something a voice can say. */
function sayable(text: string): string {
  return text
    .replace(/\s*=\s*\?/g, " equals what?")
    .replace(/_{2,}/g, " what? ")
    .replaceAll("×", " times ")
    .replaceAll("÷", " divided by ")
    .replaceAll("+", " plus ")
    .replace(/(\d)\s*[−–-]\s*(\d)/g, "$1 minus $2");
}

/** The whole question and its answers as one sentence, for the Listen button. */
export function spokenQuestion(question: QuizQuestion): string {
  const kind = promptKind(question);
  const lead =
    kind === "picture" ? "What is this?" : kind === "symbol" ? `${sayable(question.prompt)}. Find the match.` : sayable(question.prompt);
  return `${lead} ${question.options.map(sayable).join(", ")}?`;
}
