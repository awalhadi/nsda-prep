// Formative question bank: every question from the 37 formative papers, deduplicated.
// One item per unique question; `refs` lists every paper + question number it appeared in.
// Answers follow the supplied answer keys; `note` records a CBLM check where the key is disputed.
import bank from "@/data/cbta/formative.json";

export interface FormativeRef {
  paper: string; // e.g. "Formative 13", "CBT&A 13", "Formative 07 (old PDF)"
  q: number;
}

interface Base {
  id: string;
  cblm: number; // 1..12, this app's CBLM numbering
  concept: string | null; // concept id in this app, for "read the topic"
  scenario: string | null;
  question: string;
  refs: FormativeRef[];
  note?: string;
  external?: string;
}

export interface FormativeMcq extends Base {
  kind: "mcq";
  options: string[];
  answerIndex: number;
  explanation: string | null;
}

export interface FormativeShort extends Base {
  kind: "short";
  answerNote: string | null;
  answerPoints: string[];
  ordered: boolean;
}

export type FormativeItem = FormativeMcq | FormativeShort;

export const FORMATIVE = bank as FormativeItem[];

export const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function formativeByCblm(n: number): FormativeItem[] {
  return FORMATIVE.filter((q) => q.cblm === n);
}

export function formativeMcq(n: number): FormativeMcq[] {
  return FORMATIVE.filter((q): q is FormativeMcq => q.kind === "mcq" && q.cblm === n);
}

/** "Formative 13 Q1 · CBT&A 13 Q1" */
export function refsLabel(refs: FormativeRef[]): string {
  return refs.map((r) => `${r.paper} Q${r.q}`).join(" · ");
}

export const PAPER_COUNT = new Set(FORMATIVE.flatMap((q) => q.refs.map((r) => r.paper))).size;
export const REF_COUNT = FORMATIVE.reduce((s, q) => s + q.refs.length, 0);
