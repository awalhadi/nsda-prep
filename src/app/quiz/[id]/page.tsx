import { notFound } from "next/navigation";
import TopNav from "@/components/TopNav";
import QuizResumeGate from "@/components/QuizResumeGate";
import { getModuleMeta, getModuleQuestions } from "@/data/loader";
import type { MCQQuestion } from "@/data/types";

export default async function QuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ count?: string; timed?: string; spq?: string; r?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const mod = getModuleMeta(id);
  if (!mod || mod.kind !== "mcq") return notFound();

  const questions = getModuleQuestions(id) as MCQQuestion[];
  const rawCount = sp.count ?? "15";
  const count =
    rawCount === "all"
      ? questions.length
      : Math.min(parseInt(rawCount, 10) || 15, questions.length);
  const timed = sp.timed !== "0";
  const secondsPerQuestion = parseInt(sp.spq ?? "30", 10) || 30;

  return (
    <>
      <TopNav />
      <QuizResumeGate
        key={sp.r ?? "0"}
        moduleId={mod.id}
        moduleTitle={mod.title}
        allQuestions={questions}
        count={count}
        timed={timed}
        secondsPerQuestion={secondsPerQuestion}
      />
    </>
  );
}
