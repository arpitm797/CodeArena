import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  formatDateTime,
  formatDuration,
  getContestStatus,
} from "@/lib/contests";

export const dynamic = "force-dynamic";

export default async function ContestsPage() {
  const contests = await prisma.contest.findMany({
    orderBy: {
      startTime: "desc",
    },
    include: {
      _count: {
        select: { problems: true },
      },
    },
  });

  const now = new Date();

  const withStatus = contests.map((contest) => ({
    contest,
    status: getContestStatus(contest, now),
  }));

  const ongoing = withStatus.filter((c) => c.status === "Ongoing");
  const upcoming = withStatus.filter((c) => c.status === "Upcoming");
  const past = withStatus.filter((c) => c.status === "Ended");

  const sections = [
    { title: "Ongoing Contests", items: ongoing },
    { title: "Upcoming Contests", items: upcoming },
    { title: "Past Contests", items: past },
  ];

  const badgeStyles = {
    Ongoing: "bg-green-100 text-green-700",
    Upcoming: "bg-blue-100 text-blue-700",
    Ended: "bg-gray-100 text-gray-600",
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Contests</h1>

      <p className="mt-2 text-gray-600">
        Compete in rated rounds, climb the standings, and test your skills
        under time pressure.
          </p>
        </div>
        <Link href="/contests/create" className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">
          Create contest
        </Link>
      </div>

      {contests.length === 0 ? (
        <div className="mt-8 rounded-lg border p-6 text-center text-gray-500">
          No contests scheduled yet.
        </div>
      ) : (
        sections.map(
          (section) =>
            section.items.length > 0 && (
              <div key={section.title} className="mt-10">
                <h2 className="text-xl font-semibold">{section.title}</h2>

                <div className="mt-4 overflow-hidden rounded-lg border">
                  {section.items.map(({ contest, status }) => (
                    <div
                      key={contest.id}
                      className="flex flex-wrap items-center justify-between gap-4 border-b p-5 last:border-b-0"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/contests/${contest.id}`}
                            className="font-medium hover:underline"
                          >
                            {contest.title}
                          </Link>

                          <span
                            className={`rounded px-2 py-0.5 text-xs font-medium ${badgeStyles[status]}`}
                          >
                            {status}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-gray-600">
                          {formatDateTime(contest.startTime)} ·{" "}
                          {formatDuration(contest.startTime, contest.endTime)} ·{" "}
                          {contest._count.problems} problems
                        </p>
                      </div>

                      <Link
                        href={`/contests/${contest.id}`}
                        className="rounded bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                      >
                        {status === "Ended" ? "View" : "Enter"}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )
        )
      )}
    </main>
  );
}
