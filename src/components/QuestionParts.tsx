import { BookOpen, FileText } from "lucide-react";
import type { QuestionRef } from "@/data/types";
import { getCblm } from "@/data/cblm";

/** Small header chip: CBLM number + short title (CBT&A), or topic · source (web-design). */
export function QuestionTag({ cblm, topic, source }: { cblm?: string; topic: string; source: string }) {
  const c = getCblm(cblm);
  if (!c) {
    return <p className="font-mono-tag text-[11px] text-text-faint mb-3">{topic} · {source}</p>;
  }
  return (
    <p className="mb-3 inline-flex items-center gap-1.5 rounded-md border border-teal/30 bg-teal/10 px-2 py-0.5 font-mono-tag text-[11px] text-teal">
      <BookOpen size={11} /> CBLM {c.no} · {c.short}
    </p>
  );
}

/** The scenario, shown apart from the question so each is easy to read. */
export function ScenarioBox({ scenario, compact = false }: { scenario?: string | null; compact?: boolean }) {
  if (!scenario) return null;
  return (
    <div className={`rounded-xl border-l-4 border-amber/70 bg-amber/5 ${compact ? "px-3 py-2 mb-2" : "px-4 py-3 mb-4"}`}>
      <p className="text-[10px] uppercase tracking-wider text-amber font-mono-tag mb-1">Scenario</p>
      <p className={`${compact ? "text-xs" : "text-sm sm:text-[15px]"} leading-relaxed text-text-muted`}>{scenario}</p>
    </div>
  );
}

function refsText(refs: QuestionRef[]): string {
  return refs.map((r) => `${r.paper} Q${r.q}`).join(", ");
}

/** "Source: CBLM 07 — Design and Modify CBLM · Asked in: Formative 13 Q1, CBT&A 13 Q1" */
export function SourceLine({ cblm, refs }: { cblm?: string; refs?: QuestionRef[] }) {
  const c = getCblm(cblm);
  if (!c && !refs?.length) return null;
  return (
    <div className="mt-3 space-y-1 text-[11px] text-text-faint font-mono-tag">
      {c && (
        <p className="flex items-start gap-1.5">
          <BookOpen size={12} className="mt-px shrink-0 text-teal" />
          <span>
            <span className="text-text-muted">Source:</span> CBLM {c.no} — {c.title}
          </span>
        </p>
      )}
      {refs && refs.length > 0 && (
        <p className="flex items-start gap-1.5">
          <FileText size={12} className="mt-px shrink-0" />
          <span>
            <span className="text-text-muted">Asked in:</span> {refsText(refs)}
          </span>
        </p>
      )}
    </div>
  );
}

/** Short-answer model answer as a list (numbered when the points are ordered steps). */
export function AnswerPoints({
  answer,
  answerNote,
  answerPoints,
  ordered,
}: {
  answer: string;
  answerNote?: string | null;
  answerPoints?: string[];
  ordered?: boolean;
}) {
  if (!answerPoints?.length) {
    return <p className="text-[15px] leading-relaxed whitespace-pre-line">{answer}</p>;
  }
  const List = ordered ? "ol" : "ul";
  return (
    <div>
      {answerNote && <p className="text-xs text-amber font-medium mb-2">{answerNote}</p>}
      <List className={`space-y-1.5 text-[15px] leading-relaxed pl-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-teal`}>
        {answerPoints.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </List>
    </div>
  );
}
