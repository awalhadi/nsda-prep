import Link from "next/link";
import { CBLMS } from "@/data/cbta/loader";
import { FORMATIVE, PAPER_COUNT, REF_COUNT, formativeByCblm } from "@/lib/cbta/formative";
import FormativeQuestion from "@/components/cbta/FormativeQuestion";

export const metadata = { title: "Formative প্রশ্ন ও উত্তর · CBT&A" };

const bn = (n: number) => n.toLocaleString("bn-BD");

export default function FormativePage() {
  const groups = CBLMS.map((c) => {
    const rows = formativeByCblm(c.n);
    return { c, rows, mcq: rows.filter((q) => q.kind === "mcq").length, short: rows.filter((q) => q.kind === "short").length };
  }).filter((g) => g.rows.length > 0);

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <Link href="/cbta/questions" className="study-secondary">← প্রশ্নভান্ডার</Link>
      <header>
        <p className="study-eyebrow">FORMATIVE PAPERS · BY CBLM</p>
        <h1 lang="bn" className="mt-2 text-3xl font-bold">Formative প্রশ্ন ও উত্তর</h1>
        <p lang="bn" className="mt-3">
          {bn(PAPER_COUNT)}টি formative পেপারের {bn(REF_COUNT)}টি প্রশ্ন মিলিয়ে {bn(FORMATIVE.length)}টি আলাদা প্রশ্ন। একই প্রশ্ন একবারই আছে; প্রতিটির নিচে কোন পেপারের কত নম্বর প্রশ্নে এসেছে তা দেখা যাবে।
        </p>
        <p lang="bn" className="mt-2 text-sm text-ink-2">
          প্রতিটি প্রশ্ন যে CBLM-এর টপিক থেকে এসেছে সেই CBLM-এর নিচে রাখা হয়েছে। Matching প্রশ্নগুলো MCQ হিসেবে দেওয়া হয়েছে।
        </p>
      </header>

      <a className="study-secondary" href="/formative-study-guide.md" download lang="bn">সম্পূর্ণ প্রশ্নোত্তর ডাউনলোড</a>

      <section className="study-panel">
        <h2 lang="bn" className="text-xl font-bold">CBLM অনুযায়ী</h2>
        <ul className="mt-3 divide-y divide-line">
          {groups.map(({ c, mcq, short }) => (
            <li key={c.n} className="space-y-2 py-3">
              <a href={`#cblm-${c.n}`} className="block font-semibold text-brand underline">
                CBLM {c.n} · {c.title}
              </a>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span lang="bn" className="text-sm text-ink-2">MCQ {bn(mcq)} · ছোট প্রশ্ন {bn(short)}</span>
                {mcq > 0 && (
                  <Link href={`/cbta/formative/practice/${c.n}`} className="study-secondary" lang="bn">
                    MCQ অনুশীলন
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {groups.map(({ c, rows }) => (
        <section id={`cblm-${c.n}`} key={c.n} className="study-panel scroll-mt-24">
          <h2 className="text-xl font-bold">CBLM {c.n} · {c.title}</h2>
          <p lang="bn" className="mb-2 text-sm text-ink-2">{bn(rows.length)}টি প্রশ্ন</p>
          {rows.map((q) => <FormativeQuestion key={q.id} q={q} />)}
        </section>
      ))}
    </main>
  );
}
