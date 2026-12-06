import Link from "next/link";
import { prisma } from "@/lib/prisma";
import CodeEditor from "@/components/CodeEditor";

type ProblemPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProblemPage({
  params,
}: ProblemPageProps) {
  const { id } = await params;

  const problem = await prisma.problem.findUnique({
    where: {
      id: Number(id),
    },
    select: {
      id: true,
      title: true,
      description: true,
      difficulty: true,
      sampleInput: true,
      sampleOutput: true,
    },
  });

  if (!problem) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-2xl font-bold">Problem not found</h1>

        <Link
          href="/problems"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          ← Back to problems
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link
        href="/problems"
        className="text-sm text-gray-600 hover:underline"
      >
        ← Back to problems
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{problem.id}. {problem.title}</h1>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{problem.difficulty}</span>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <section className="rounded-lg border bg-white p-6">
          <h2 className="text-xl font-semibold">Description</h2>
          <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-700">{problem.description}</p>
          {problem.sampleInput !== null && problem.sampleOutput !== null && (
            <div className="mt-8">
              <h3 className="text-base font-semibold">Example 1</h3>
              <div className="mt-3 rounded-md bg-gray-50 p-4 text-sm">
                <p className="font-semibold">Input</p>
                <pre className="mt-1 whitespace-pre-wrap font-mono text-gray-700">{problem.sampleInput || "(empty)"}</pre>
                <p className="mt-4 font-semibold">Output</p>
                <pre className="mt-1 whitespace-pre-wrap font-mono text-gray-700">{problem.sampleOutput || "(empty)"}</pre>
              </div>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-lg border bg-white">
          <div className="border-b p-4">
            <h2 className="font-semibold">Your solution</h2>
            <p className="mt-1 text-sm text-gray-500">Starter code is ready. Run it with the example input or edit the input below.</p>
          </div>
          <CodeEditor
            problemId={problem.id}
            sampleInput={problem.sampleInput ?? ""}
            sampleOutput={problem.sampleOutput ?? ""}
          />
        </section>
      </div>
    </main>
  );
}
