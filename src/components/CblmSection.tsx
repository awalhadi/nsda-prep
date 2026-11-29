"use client";

import Link from "next/link";
import { ListChecks, NotebookPen, ClipboardCheck, PauseCircle } from "lucide-react";
import { CBLMS, CBLM_SOURCE_URL } from "@/data/cblm";
import { MODULES, CBTA_MOCK_ID } from "@/data/loader";
import type { ModuleMeta } from "@/data/types";

type InProgress = { answeredCount: number; totalCount: number } | null;

function accColor(acc: number | null | undefined) {
  if (acc === null || acc === undefined) return "var(--text-faint)";
  return acc >= 80 ? "var(--accent-teal)" : acc >= 50 ? "var(--accent-amber)" : "var(--accent-rose)";
}

function ModuleLink({ mod, acc, inProgress }: { mod?: ModuleMeta; acc: number | null | undefined; inProgress?: InProgress }) {
  if (!mod) return <span className="text-[11px] text-text-faint font-mono-tag px-3 py-1.5">—</span>;
  const isMcq = mod.kind === "mcq";
  const Icon = isMcq ? ListChecks : NotebookPen;
  const href = inProgress ? `/quiz/${mod.id}` : `/module/${mod.id}`;
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-2 px-3 py-1.5 text-xs hover:border-teal/60 transition"
    >
      <Icon size={13} className="text-teal" />
      <span>{isMcq ? "MCQ" : "Short answer"}</span>
      <span className="font-mono-tag text-text-faint">{mod.count}</span>
      {inProgress ? (
        <PauseCircle size={12} className="text-amber" />
      ) : (
        acc !== null && acc !== undefined && (
          <span className="font-mono-tag tabular-nums" style={{ color: accColor(acc) }}>{acc}%</span>
        )
      )}
    </Link>
  );
}

/** CBT&A modules grouped by CBLM: one row per CBLM with its MCQ set and short-answer deck. */
export default function CblmSection({
  accuracy,
  inProgress,
}: {
  accuracy: Record<string, number | null>;
  inProgress: Record<string, InProgress>;
}) {
  const cbta = MODULES.filter((m) => m.group === "cbta");
  if (cbta.length === 0) return null;
  const mock = cbta.find((m) => m.id === CBTA_MOCK_ID);
  const total = cbta.filter((m) => m.id !== CBTA_MOCK_ID).reduce((s, m) => s + m.count, 0);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display font-semibold text-lg">CBT&amp;A — by CBLM</h2>
          <p className="text-xs text-text-muted mt-0.5">
            {total} unique questions from the formative papers, each tagged with its source CBLM and paper.{" "}
            <a href={CBLM_SOURCE_URL} target="_blank" rel="noreferrer" className="text-teal hover:underline">
              NSDA CBLM list
            </a>
          </p>
        </div>
        {mock && (
          <Link
            href={inProgress[mock.id] ? `/quiz/${mock.id}` : `/module/${mock.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber text-[#1a1200] font-semibold text-sm px-4 py-2 hover:brightness-110 transition"
          >
            <ClipboardCheck size={14} /> Mixed mock exam
          </Link>
        )}
      </div>
      <div className="rounded-2xl border border-border-subtle bg-surface divide-y divide-border-subtle">
        {CBLMS.map((c) => {
          const mcq = cbta.find((m) => m.cblm === c.no && m.kind === "mcq");
          const short = cbta.find((m) => m.cblm === c.no && m.kind === "flashcards");
          if (!mcq && !short) return null;
          return (
            <div key={c.no} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
              <span className="font-mono-tag text-sm font-semibold text-teal w-16 shrink-0">CBLM {c.no}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm leading-snug">{c.title}</p>
                <p className="text-[11px] text-text-faint mt-0.5 leading-snug">{c.covers}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <ModuleLink mod={mcq} acc={mcq ? accuracy[mcq.id] : null} inProgress={mcq ? inProgress[mcq.id] : null} />
                <ModuleLink mod={short} acc={short ? accuracy[short.id] : null} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
