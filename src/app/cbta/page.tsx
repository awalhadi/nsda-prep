import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import InstallApp from "@/components/app/InstallApp";
import ProgressBackup from "@/components/cbta/ProgressBackup";
import OfflineButton from "@/components/cbta/OfflineButton";
import SearchClient from "@/components/cbta/SearchClient";
import { modules } from "./must-know/topics";
import StudyDashboard from "@/components/cbta/StudyDashboard";
import { CBLMS, CONCEPT_INDEX, CONTENT_VERSION, getGuide, getConcept, lessonCount, lessonGroups } from "@/data/cbta/loader";

export const metadata: Metadata = { title: "আজকের পড়া · CBT&A Level 4", description: "বাংলায় বুঝুন, নিজের অগ্রগতি দেখুন, প্রতিদিনের ছোট study plan দিয়ে প্রস্তুতি নিন।" };
export default function CbtaHome() {
  const guides = CBLMS.map((c) => ({ n: c.n, guide: getGuide(c.n) }));
  const required = new Set<string>(modules.flatMap((m) => m.topics.map(([id]) => id)));
  const titles = new Map(guides.flatMap(({ guide }) =>
    guide?.sections.flatMap((section) => section.topics.map((t) => [t.concept, t.title_bn] as const)) ?? []
  ));
  const concepts = CONCEPT_INDEX.map((c) => {
    const lesson = getConcept(c.id)!;
    return {
      id: c.id, title: c.title, score: c.score, cblms: c.cblms,
      bn: titles.get(c.id) ?? "", required: required.has(c.id),
      explanation: lesson.banglaExplanation.join(" "), example: lesson.example.bn || lesson.example.en,
      prompt: lesson.practice.short.prompt, answer: lesson.practice.short.modelAnswer,
      points: lesson.practice.short.keyPoints.map((point) => point.text),
    };
  });
  const courses = CBLMS.map((c) => ({ n: c.n, title: c.title, bn: guides.find((g) => g.n === c.n)?.guide?.title_bn ?? "", concepts: c.conceptIds, topics: lessonCount(lessonGroups(c)) }));
  return <main className="mx-auto max-w-6xl space-y-7 px-4 pb-8 pt-6 sm:px-7 sm:pt-8 lg:px-9">
    <nav aria-label="পড়ার অগ্রাধিকার" className="flex flex-wrap gap-2">
      <Link href="/cbta/guide" className="study-secondary">Important · প্রশ্নে দেখা বিষয়</Link>
      <Link href="/cbta/must-know" className="study-primary">Must Know · আবশ্যিক কাজ</Link>
    </nav>
    <StudyDashboard concepts={concepts} courses={courses} />
    <section className="study-panel"><h2 lang="bn" className="mb-3 text-xl font-bold">নির্দিষ্ট কিছু খুঁজছেন?</h2><SearchClient index={CONCEPT_INDEX} /></section>
    <Link href="/cbta/questions" className="study-panel flex items-center gap-4 hover:border-brand"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand"><ClipboardCheck size={23} /></span><span className="flex-1"><span lang="bn" className="block text-lg font-bold">৪২৮টি প্রশ্ন, টপিকের পাশে</span><span lang="bn" className="mt-1 block text-sm text-ink-2">সহজ উত্তর, বাংলা নোট ও উদাহরণ দিয়ে প্রস্তুতি যাচাই করুন।</span></span><ArrowRight size={20} className="shrink-0 text-brand" /></Link>
    <ProgressBackup />
    <section id="offline-study" className="study-panel scroll-mt-24 space-y-4">
      <h2 lang="bn" className="text-xl font-bold">অ্যাপ ব্যবহারের সহায়তা</h2>
      <InstallApp />
      <OfflineButton version={`${CONTENT_VERSION}-formative-v8`} />
    </section>
  </main>;
}
