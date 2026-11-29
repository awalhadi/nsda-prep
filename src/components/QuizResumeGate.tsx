"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Play } from "lucide-react";
import type { MCQQuestion } from "@/data/types";
import QuizClient from "@/components/QuizClient";
import { getInProgressSession, clearInProgressSession } from "@/lib/storage";
import type { InProgressSession } from "@/lib/storage";

interface Props {
  moduleId: string;
  moduleTitle: string;
  allQuestions: MCQQuestion[];
  count: number;
  timed: boolean;
  secondsPerQuestion: number;
}

export default function QuizResumeGate({ moduleId, moduleTitle, allQuestions, count, timed, secondsPerQuestion }: Props) {
  const [checked, setChecked] = useState(false);
  const [session, setSession] = useState<InProgressSession | null>(null);
  const [resuming, setResuming] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage check on mount
    setSession(getInProgressSession(moduleId));
    setChecked(true);
  }, [moduleId]);

  if (!checked) return null;

  if (session && !resuming) {
    const answeredCount = Object.keys(session.answers).length;
    return (
      <div className="mx-auto max-w-xl px-4 sm:px-6 py-16 text-center space-y-5">
        <h1 className="font-display font-bold text-2xl">Unfinished exam</h1>
        <p className="text-text-muted text-sm">
          You have a paused {moduleTitle} session — {answeredCount} of {session.questionIds.length} questions answered.
        </p>
        <div className="flex gap-2 justify-center flex-wrap">
          <button
            onClick={() => setResuming(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal text-[#052924] font-semibold text-sm px-4 py-2 hover:brightness-110 transition"
          >
            <Play size={14} fill="currentColor" /> Resume
          </button>
          <button
            onClick={() => {
              clearInProgressSession(moduleId);
              setSession(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-2 text-sm px-4 py-2 hover:border-teal/60 transition"
          >
            <RotateCcw size={14} /> Start over
          </button>
        </div>
      </div>
    );
  }

  return (
    <QuizClient
      moduleId={moduleId}
      moduleTitle={moduleTitle}
      allQuestions={allQuestions}
      count={count}
      timed={timed}
      secondsPerQuestion={secondsPerQuestion}
      initialState={resuming && session ? session : undefined}
    />
  );
}
