import Link from "next/link";
import { prisma } from "@/lib/prisma";
import CountdownTimer from "@/components/CountdownTimer";
import {
  formatDateTime,
  formatDuration,
  getContestStatus,
  getProblemLabel,
} from "@/lib/contests";

export const dynamic = "force-dynamic";

type ContestPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ContestPage({
  params,
}: ContestPageProps) {
  const { id } = await params;

  const contest = await prisma.contest.findUnique({
    where: {
      id: Number(id),
    },
    include: {
      problems: {
        orderBy: {
          order: "asc",
        },
        include: {
          problem: true,
        },
      },
    },
  });

  if (!contest) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-2xl font-bold">Contest not found</h1>

        <Link
          href="/contests"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          ← Back to contests
        </Link>
      </main>
    );
  }

  const now = new Date();
  const status = getContestStatus(contest, now);

  const solvedCounts = await prisma.submission.groupBy({
    by: ["problemId"],
    where: {
      contestId: contest.id,
      status: "Accepted",
    },
    _count: {
      _all: true,
    },
  });

  const solvedByProblem = new Map(
    solvedCounts.map((entry) => [entry.problemId, entry._count._all])
  );

  const badgeStyles = {
    Ongoing: "bg-green-100 text-green-700",
    Upcoming: "bg-blue-100 text-blue-700",
    Ended: "bg-gray-100 text-gray-600",
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link
        href="/contests"
        className="text-sm text-gray-600 hover:underline"
      >
        ← Back to contests
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{contest.title}</h1>

            <span
              className={`rounded px-2 py-1 text-xs font-medium ${badgeStyles[status]}`}
            >
              {status}
            </span>
          </div>

          <p className="mt-3 max-w-3xl leading-7 text-gray-700">
            {contest.description}
          </p>

          <p className="mt-3 text-sm text-gray-600">
            {formatDateTime(contest.startTime)} →{" "}
            {formatDateTime(contest.endTime)} ·{" "}
            {formatDuration(contest.startTime, contest.endTime)}
          </p>
        </div>
      </div>

      {status !== "Ended" && (
        <div className="mt-6 max-w-xl">
          <CountdownTimer
            targetTime={
              status === "Upcoming"
                ? contest.startTime.toISOString()
                : contest.endTime.toISOString()
            }
            label={
              status === "Upcoming" ? "Contest starts in" : "Contest ends in"
            }
          />
        </div>
      )}

      {status === "Upcoming" && (
        <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          This contest has not started yet. Problems will be available when
          the timer hits zero.
        </div>
      )}

      {status === "Ended" && (
        <div className="mt-6 rounded-lg border bg-gray-50 p-4 text-sm text-gray-600">
          This contest has ended. You can still solve the problems in practice
          mode — submissions won&apos;t count toward standings.
        </div>
      )}

      <div className="mt-10">
        <h2 className="text-xl font-semibold">Problems</h2>

        {status === "Upcoming" ? (
          <div className="mt-4 rounded-lg border p-6 text-center text-gray-500">
            Problems are hidden until the contest starts.
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-lg border">
            {contest.problems.map((contestProblem) => (
              <div
                key={contestProblem.problemId}
                className="flex flex-wrap items-center justify-between gap-4 border-b p-5 last:border-b-0"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded bg-gray-100 font-semibold">
                    {getProblemLabel(contestProblem.order)}
                  </span>

                  <div>
                    <Link
                      href={{
                        pathname: `/problems/${contestProblem.problemId}`,
                        query:
                          status === "Ongoing"
                            ? { contestId: contest.id }
                            : undefined,
                      }}
                      className="font-medium hover:underline"
                    >
                      {contestProblem.problem.title}
                    </Link>

                    <p className="mt-1 text-sm text-gray-600">
                      {contestProblem.problem.difficulty} ·{" "}
                      {contestProblem.points} points ·{" "}
                      {solvedByProblem.get(contestProblem.problemId) ?? 0}{" "}
                      {solvedByProblem.get(contestProblem.problemId) === 1
                        ? "solve"
                        : "solves"}
                    </p>
                  </div>
                </div>

                <Link
                  href={{
                    pathname: `/problems/${contestProblem.problemId}`,
                    query:
                      status === "Ongoing"
                        ? { contestId: contest.id }
                        : undefined,
                  }}
                  className="rounded bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  {status === "Ongoing" ? "Solve" : "Practice"}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
