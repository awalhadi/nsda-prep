import manifest from "./manifest.json";
import type { ModuleMeta, MCQQuestion, CardQuestion } from "./types";
import { CBLMS } from "./cblm";
import cbtaBank from "./cbta/bank.json";

import html from "./html.json";
import css from "./css.json";
import javascript from "./javascript.json";
import bootstrap from "./bootstrap.json";
import designUx from "./design-ux.json";
import toolsWorkflow from "./tools-workflow.json";
import colorTheory from "./color-theory.json";
import practiceTest1 from "./practice-test-1.json";
import writtenL3Mcq from "./written-l3-mcq.json";
import flashHtml from "./flash-html.json";
import flashCss from "./flash-css.json";
import flashJs from "./flash-js.json";
import flashJquery from "./flash-jquery.json";
import flashBootstrap from "./flash-bootstrap.json";
import flashGeneral from "./flash-general.json";

const MODULE_DATA: Record<string, (MCQQuestion | CardQuestion)[]> = {
  html: html as MCQQuestion[],
  css: css as MCQQuestion[],
  javascript: javascript as MCQQuestion[],
  bootstrap: bootstrap as MCQQuestion[],
  "design-ux": designUx as MCQQuestion[],
  "tools-workflow": toolsWorkflow as MCQQuestion[],
  "color-theory": colorTheory as MCQQuestion[],
  "practice-test-1": practiceTest1 as MCQQuestion[],
  "written-l3-mcq": writtenL3Mcq as MCQQuestion[],
  "flash-html": flashHtml as CardQuestion[],
  "flash-css": flashCss as CardQuestion[],
  "flash-js": flashJs as CardQuestion[],
  "flash-jquery": flashJquery as CardQuestion[],
  "flash-bootstrap": flashBootstrap as CardQuestion[],
  "flash-general": flashGeneral as CardQuestion[],
};

// ---- CBT&A bank: one MCQ module + one short-answer deck per CBLM, plus a mixed mock exam ----
const CBTA_MCQ = (cbtaBank as { mcq: MCQQuestion[] }).mcq;
const CBTA_CARDS = (cbtaBank as { cards: CardQuestion[] }).cards;
export const CBTA_MOCK_ID = "cbta-mock";

const CBTA_MODULES: ModuleMeta[] = [];
for (const c of CBLMS) {
  const mcq = CBTA_MCQ.filter((q) => q.cblm === c.no);
  const cards = CBTA_CARDS.filter((q) => q.cblm === c.no);
  if (mcq.length) {
    const id = `cbta-${c.no}`;
    MODULE_DATA[id] = mcq;
    CBTA_MODULES.push({
      id, title: `CBLM ${c.no} · ${c.short}`, kind: "mcq", icon: "GraduationCap",
      count: mcq.length, group: "cbta", cblm: c.no, description: c.covers,
    });
  }
  if (cards.length) {
    const id = `cbta-${c.no}-short`;
    MODULE_DATA[id] = cards;
    CBTA_MODULES.push({
      id, title: `CBLM ${c.no} · ${c.short} (short answers)`, kind: "flashcards", icon: "NotebookPen",
      count: cards.length, group: "cbta", cblm: c.no, description: c.covers,
    });
  }
}
if (CBTA_MCQ.length) {
  MODULE_DATA[CBTA_MOCK_ID] = CBTA_MCQ;
  CBTA_MODULES.push({
    id: CBTA_MOCK_ID, title: "CBT&A Mixed Mock Exam", kind: "mcq", icon: "ClipboardCheck",
    count: CBTA_MCQ.length, group: "cbta",
    description: "Random questions drawn from all 11 CBLMs, like the real formative paper.",
  });
}

export const MODULES: ModuleMeta[] = [
  ...(manifest as ModuleMeta[]).map((m) => ({ ...m, group: m.group ?? ("web" as const) })),
  ...CBTA_MODULES,
];

export function getModuleMeta(id: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getModuleQuestions(id: string): (MCQQuestion | CardQuestion)[] {
  return MODULE_DATA[id] ?? [];
}

/** Every MCQ once (the mock exam re-uses CBLM questions, so it is skipped). */
export function getAllMcqQuestions(): MCQQuestion[] {
  return MODULES.filter((m) => m.kind === "mcq" && m.id !== CBTA_MOCK_ID).flatMap(
    (m) => MODULE_DATA[m.id] as MCQQuestion[]
  );
}

/** CBT&A modules for one CBLM (MCQ first, then short answers). */
export function getCblmModules(no: string): ModuleMeta[] {
  return MODULES.filter((m) => m.group === "cbta" && m.cblm === no);
}

export function getAllModuleIds(): string[] {
  return MODULES.map((m) => m.id);
}
