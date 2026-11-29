"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, X, RotateCcw, ArrowRight } from "lucide-react";
import { LETTERS, refsLabel, type FormativeMcq } from "@/lib/cbta/formative";
import { recordPractice } from "@/lib/cbta/progress";
import { ScenarioBox } from "./FormativeQuestion";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** One-question-at-a-time practice over a CBLM's formative MCQs. */
export default function FormativePractice({ items, backHref }: { items: FormativeMcq[]; backHref: string }) {
  const [deck, setDeck] = useState<FormativeMcq[]>(items);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [wrong, setWrong] = useState<FormativeMcq[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // shuffle after mount so server and client render the same first question
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time shuffle on mount
    setDeck(shuffle(items));
  }, [items]);

  if (deck.length === 0) return <p lang="bn">এই CBLM-এ কোনো MCQ নেই।</p>;

  const q = deck[idx];
  const answered = chosen !== null;

  function choose(i: number) {
    if (answered) return;
    setChosen(i);
    const correct = i === q.answerIndex;
    if (!correct) setWrong((w) => [...w, q]);
    if (q.concept) recordPractice(q.concept, "mcq", correct);
  }

  function next() {
    if (idx + 1 >= deck.length) setDone(true);
    else {
      setIdx(idx + 1);
      setChosen(null);
    }
  }

  function restart(list: FormativeMcq[]) {
    setDeck(shuffle(list));
    setIdx(0);
    setChosen(null);
    setWrong([]);
    setDone(false);
  }

  if (done) {
    const score = deck.length - wrong.length;
    return (
      <section className="study-panel space-y-4 text-center">
        <p className="text-4xl font-extrabold">{score}/{deck.length}</p>
        <p lang="bn">{wrong.length === 0 ? "সবগুলো ঠিক হয়েছে।" : `${wrong.length}টি প্রশ্ন আবার দেখুন।`}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {wrong.length > 0 && (
            <button className="study-primary inline-flex items-center gap-2" onClick={() => restart(wrong)}>
              <RotateCcw size={16} /> <span lang="bn">ভুলগুলো আবার</span>
            </button>
          )}
          <button className="study-secondary inline-flex items-center gap-2" onClick={() => restart(items)}>
            <RotateCcw size={16} /> <span lang="bn">আবার শুরু</span>
          </button>
          <Link className="study-secondary" href={backHref} lang="bn">প্রশ্নের তালিকা</Link>
        </div>
      </section>
    );
  }

  const correct = answered && chosen === q.answerIndex;
  return (
    <section className="study-panel space-y-4">
      <div className="flex items-center justify-between text-sm text-ink-2">
        <span>Q{idx + 1} / {deck.length}</span>
        <span lang="bn">ভুল: {wrong.length}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-brand transition-all" style={{ width: `${(idx / deck.length) * 100}%` }} />
      </div>
      <ScenarioBox text={q.scenario} />
      <h2 className="text-xl font-bold leading-snug">{q.question}</h2>
      <div className="space-y-2">
        {q.options.map((o, i) => {
          let cls = "border-line hover:border-brand";
          if (answered) {
            if (i === q.answerIndex) cls = "border-ok bg-ok-soft";
            else if (i === chosen) cls = "border-danger-line bg-danger-soft";
            else cls = "border-line opacity-60";
          }
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => choose(i)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${cls}`}
            >
              <span className="font-bold text-ink-2">{LETTERS[i]}</span>
              <span className="flex-1">{o}</span>
              {answered && i === q.answerIndex && <Check size={18} />}
              {answered && i === chosen && i !== q.answerIndex && <X size={18} />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`space-y-2 rounded-xl p-4 ${correct ? "bg-ok-soft" : "bg-danger-soft"}`}>
          <p className="font-bold">
            <span lang="bn">{correct ? "ঠিক!" : "ঠিক উত্তর:"}</span> {LETTERS[q.answerIndex]}) {q.options[q.answerIndex]}
          </p>
          {q.explanation && <p className="leading-relaxed">{q.explanation}</p>}
          {q.note && <p className="text-sm"><span lang="bn" className="font-semibold">CBLM যাচাই: </span>{q.note}</p>}
          <p className="text-sm text-ink-2">{refsLabel(q.refs)}</p>
          {q.concept && (
            <Link className="text-sm font-semibold text-brand underline" href={`/cbta/concept/${q.concept}`} lang="bn">
              বাংলায় টপিক পড়ুন →
            </Link>
          )}
        </div>
      )}
      {answered && (
        <button className="study-primary inline-flex items-center gap-2" onClick={next} autoFocus>
          <span lang="bn">{idx + 1 >= deck.length ? "ফলাফল" : "পরের প্রশ্ন"}</span> <ArrowRight size={16} />
        </button>
      )}
    </section>
  );
}
