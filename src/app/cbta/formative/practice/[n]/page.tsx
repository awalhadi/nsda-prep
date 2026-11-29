import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCblm } from "@/data/cbta/loader";
import { FORMATIVE, formativeMcq } from "@/lib/cbta/formative";
import FormativePractice from "@/components/cbta/FormativePractice";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...new Set(FORMATIVE.filter((q) => q.kind === "mcq").map((q) => q.cblm))].map((n) => ({ n: String(n) }));
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  return { title: `Formative MCQ · CBLM ${(await params).n} · CBT&A` };
}

export default async function FormativePracticePage({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  const c = getCblm(n);
  const items = formativeMcq(n);
  if (!c || items.length === 0) notFound();
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <Link href={`/cbta/formative#cblm-${n}`} className="study-secondary" lang="bn">← Formative প্রশ্ন</Link>
      <header>
        <p className="study-eyebrow">FORMATIVE MCQ PRACTICE</p>
        <h1 className="mt-2 text-2xl font-bold">CBLM {n} · {c.title}</h1>
        <p lang="bn" className="mt-2 text-ink-2">formative পেপারের {items.length.toLocaleString("bn-BD")}টি MCQ। উত্তর দিলে সঙ্গে সঙ্গে ব্যাখ্যা ও উৎস দেখাবে।</p>
      </header>
      <FormativePractice items={items} backHref={`/cbta/formative#cblm-${n}`} />
    </main>
  );
}
