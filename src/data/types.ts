export type QuestionType = "mcq" | "card";

/** Where a question appeared in the original papers (CBT&A bank). */
export interface QuestionRef {
  paper: string; // e.g. "Formative 13", "CBT&A 13"
  q: number; // question number in that paper
  part?: "mcq" | "matching" | "short";
}

interface CbtaFields {
  /** Scenario shown above the question, separate from it. */
  scenario?: string | null;
  /** CBLM number ("01".."11"), see src/data/cblm.ts. */
  cblm?: string;
  /** Every paper/question number this item appeared in. */
  refs?: QuestionRef[];
}

export interface MCQQuestion extends CbtaFields {
  id: string;
  type: "mcq";
  question: string;
  options: string[];
  answerIndex: number;
  topic: string;
  source: string;
  /** Why the correct answer is correct. */
  explanation?: string;
}

export interface CardQuestion extends CbtaFields {
  id: string;
  type: "card";
  question: string;
  /** Plain-text answer (always present; used as fallback). */
  answer: string;
  topic: string;
  source: string;
  /** e.g. "Any 4 of the following:" */
  answerNote?: string | null;
  /** Answer split into points; shown as a list when present. */
  answerPoints?: string[];
  /** Points are steps in order (numbered list). */
  ordered?: boolean;
}

export type AnyQuestion = MCQQuestion | CardQuestion;

export interface ModuleMeta {
  id: string;
  title: string;
  kind: "mcq" | "flashcards";
  icon: string;
  count: number;
  /** "web" (default) or "cbta" (CBT&A bank, grouped by CBLM). */
  group?: "web" | "cbta";
  /** CBLM number for CBT&A modules. */
  cblm?: string;
  description?: string;
}
