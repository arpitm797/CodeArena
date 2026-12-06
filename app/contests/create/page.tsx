import Link from "next/link";
import { prisma } from "@/lib/prisma";
import CreateContestForm from "./CreateContestForm";

export const dynamic = "force-dynamic";

export default async function CreateContestPage() {
  const problems = await prisma.problem.findMany({
    where: { isActive: true },
    orderBy: { id: "asc" },
    select: {
      id: true,
      title: true,
      difficulty: true,
      _count: { select: { testCases: true } },
    },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/contests" className="text-sm text-gray-600 hover:underline">← Back to contests</Link>
      <h1 className="mt-5 text-3xl font-bold">Create a contest</h1>
      <p className="mt-2 text-gray-600">Set the schedule and choose the problems participants will solve.</p>
      <CreateContestForm problems={problems.map(({ _count, ...problem }) => ({ ...problem, testCaseCount: _count.testCases }))} />
    </main>
  );
}
