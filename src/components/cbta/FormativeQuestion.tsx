import Link from "next/link";
import { LETTERS, refsLabel, type FormativeItem } from "@/lib/cbta/formative";

/** Scenario shown in its own box, apart from the question. */
export function ScenarioBox({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="rounded-xl border-l-4 border-brand bg-sand px-4 py-3">
      <p className="text-xs font-bold tracking-wide text-brand">SCENARIO</p>
      <p className="mt-1 leading-relaxed">{text}</p>
    </div>
  );
}

/** One formative question with its answer behind a "say it first" toggle. */
export default function FormativeQuestion({ q }: { q: FormativeItem }) {
  return (
    <article className="space-y-3 border-t border-line py-5">
      <p data-refs className="text-sm text-ink-2">{refsLabel(q.refs)}</p>
      <ScenarioBox text={q.scenario} />
      <h3 className="font-bold leading-snug">{q.question}</h3>
      {q.kind === "mcq" && (
        <ol className="space-y-1.5">
          {q.options.map((o, i) => (
            <li key={i} className="flex gap-2 rounded-lg border border-line px-3 py-2">
              <span className="font-bold text-ink-2">{LETTERS[i]}</span>
              <span>{o}</span>
            </li>
          ))}
        </ol>
      )}
      <details>
        <summary lang="bn" className="min-h-11 cursor-pointer py-2 font-semibold text-brand">নিজে বলুন, তারপর উত্তর দেখুন</summary>
        <div className="space-y-2 rounded-xl bg-brand-soft p-4">
          {q.kind === "mcq" ? (
            <>
              <p className="font-bold">
                <span lang="bn">উত্তর:</span> {LETTERS[q.answerIndex]}) {q.options[q.answerIndex]}
              </p>
              {q.explanation && <p className="leading-relaxed">{q.explanation}</p>}
            </>
          ) : (
            <>
              {q.answerNote && <p className="text-sm font-semibold">{q.answerNote}</p>}
              {q.ordered ? (
                <ol className="list-decimal space-y-1 ps-5">{q.answerPoints.map((p, i) => <li key={i}>{p}</li>)}</ol>
              ) : (
                <ul className="list-disc space-y-1 ps-5">{q.answerPoints.map((p, i) => <li key={i}>{p}</li>)}</ul>
              )}
            </>
          )}
        </div>
        {q.note && (
          <p className="mt-2 rounded-xl border border-sand-line bg-sand p-3 text-sm">
            <span lang="bn" className="font-semibold">CBLM যাচাই: </span>{q.note}
          </p>
        )}
        <p lang="bn" className="mt-2 text-sm text-ink-2">উত্তর সরবরাহ করা answer key অনুযায়ী।</p>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          {q.concept && (
            <Link className="font-semibold text-brand underline" href={`/cbta/concept/${q.concept}`} lang="bn">
              বাংলায় টপিক ও CBLM সূত্র পড়ুন →
            </Link>
          )}
          {q.external && <a className="underline" href={q.external} lang="bn">সরকারি সূত্র</a>}
        </div>
      </details>
    </article>
  );
}
