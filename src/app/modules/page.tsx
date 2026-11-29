"use client";

import { useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import ModuleCard from "@/components/ModuleCard";
import CblmSection from "@/components/CblmSection";
import { MODULES } from "@/data/loader";
import { moduleStats, getInProgressSummary } from "@/lib/storage";

export default function ModulesPage() {
  const [modAcc, setModAcc] = useState<Record<string, number | null>>({});
  const [modInProgress, setModInProgress] = useState<Record<string, ReturnType<typeof getInProgressSummary>>>({});

  useEffect(() => {
    const acc: Record<string, number | null> = {};
    const inProgress: Record<string, ReturnType<typeof getInProgressSummary>> = {};
    MODULES.forEach((m) => {
      acc[m.id] = moduleStats(m.id).accuracy;
      inProgress[m.id] = getInProgressSummary(m.id);
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration on mount
    setModAcc(acc);
    setModInProgress(inProgress);
  }, []);

  const web = MODULES.filter((m) => m.group !== "cbta");
  const mcq = web.filter((m) => m.kind === "mcq");
  const flash = web.filter((m) => m.kind === "flashcards");

  return (
    <>
      <TopNav />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <div>
          <p className="font-mono-tag text-xs text-teal mb-1">$ ls ./modules</p>
          <h1 className="font-display font-bold text-2xl">All practice modules</h1>
          <p className="text-text-muted text-sm mt-1">
            Every question from your source sheets: CBT&amp;A grouped by CBLM, and Web Design by topic.
          </p>
        </div>
        <CblmSection accuracy={modAcc} inProgress={modInProgress} />
        <section>
          <h2 className="font-display font-semibold text-lg mb-3">Web Design — MCQ practice sets</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {mcq.map((m) => (
              <ModuleCard key={m.id} mod={m} accuracy={modAcc[m.id] ?? null} inProgress={modInProgress[m.id]} />
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-display font-semibold text-lg mb-3">Web Design — flashcard decks</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {flash.map((m) => (
              <ModuleCard key={m.id} mod={m} accuracy={modAcc[m.id] ?? null} inProgress={modInProgress[m.id]} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
