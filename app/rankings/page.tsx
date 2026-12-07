import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const difficultyPoints: Record<string, number> = {
  Easy: 800,
  Medium: 1200,
  Hard: 1600,
};

export default async function RankingsPage() {
  const submissions = await prisma.submission.findMany({
    where: { userId: { not: null }, status: "Accepted", problem: { isActive: true } },
    select: {
      userId: true,
      user: { select: { name: true } },
      problemId: true,
      problem: { select: { difficulty: true } },
    },
  });

  const byUser = new Map<number, {
    id: number;
    name: string;
    solved: Map<number, number>;
    acceptedSubmissions: number;
  }>();

  for (const submission of submissions) {
    if (submission.userId === null || !submission.user) continue;
    let entry = byUser.get(submission.userId);
    if (!entry) {
      entry = { id: submission.userId, name: submission.user.name, solved: new Map(), acceptedSubmissions: 0 };
      byUser.set(submission.userId, entry);
    }
    entry.acceptedSubmissions += 1;
    if (!entry.solved.has(submission.problemId)) {
      entry.solved.set(submission.problemId, difficultyPoints[submission.problem.difficulty] ?? 500);
    }
  }

  const rankings = [...byUser.values()].map((entry) => ({
    ...entry,
    score: [...entry.solved.values()].reduce((sum, points) => sum + points, 0),
  })).sort((a, b) =>
    b.score - a.score || b.solved.size - a.solved.size || a.name.localeCompare(b.name)
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div>
        <p className="text-sm font-medium text-blue-700">CodeArena community</p>
        <h1 className="mt-1 text-3xl font-bold">Rankings</h1>
        <p className="mt-2 text-gray-600">Earn points by solving problems: Easy 800, Medium 1,200, Hard 1,600.</p>
      </div>

      {rankings.length === 0 ? (
        <div className="mt-8 rounded-lg border p-8 text-center">
          <h2 className="font-semibold">No ranked solutions yet</h2>
          <p className="mt-2 text-sm text-gray-600">Sign in and get your first problem accepted to appear here.</p>
          <Link href="/problems" className="mt-4 inline-block rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">Browse problems</Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 font-semibold">Rank</th>
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Score</th>
                <th className="p-4 font-semibold">Problems solved</th>
                <th className="p-4 font-semibold">Accepted submissions</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((entry, index) => (
                <tr key={entry.id} className="border-t">
                  <td className="p-4 text-gray-500">{index + 1}</td>
                  <td className="p-4 font-medium">{entry.name}</td>
                  <td className="p-4 font-semibold">{entry.score.toLocaleString()}</td>
                  <td className="p-4">{entry.solved.size}</td>
                  <td className="p-4">{entry.acceptedSubmissions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
