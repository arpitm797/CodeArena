import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const now = new Date();
  const [problemCount, upcomingContestCount] = await Promise.all([
    prisma.problem.count({ where: { isActive: true } }),
    prisma.contest.count({ where: { startTime: { gt: now } } }),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10 md:py-14">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-gray-950 via-gray-900 to-slate-800 px-7 py-10 text-white shadow-xl sm:px-10 sm:py-14 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Your coding practice starts here
          </span>
          <h1 className="mt-6 max-w-xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Think clearly.<br />
            <span className="text-blue-300">Solve confidently.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-gray-300 sm:text-lg">
            Build your problem-solving skills one challenge at a time. Write a solution, run it against sample input, and keep improving.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/problems" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-blue-50">
              Start Solving <span aria-hidden="true">→</span>
            </Link>
            <Link href="/contests" className="inline-flex items-center rounded-lg border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Explore contests
            </Link>
          </div>
        </div>

        <div className="mt-10 lg:mt-0">
          <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-gray-950/60 p-4 shadow-2xl backdrop-blur sm:p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs text-gray-400">solution.py</span>
            </div>
            <div className="space-y-3 py-5 font-mono text-sm">
              <p><span className="text-violet-300">def</span> <span className="text-blue-200">solve</span><span className="text-gray-300">():</span></p>
              <p className="pl-5 text-gray-400"># read the input</p>
              <p className="pl-5 text-gray-400"># find your approach</p>
              <p className="pl-5 text-gray-400"># print the answer</p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-emerald-400/15 bg-emerald-400/10 px-4 py-3">
              <span className="text-sm text-emerald-100">Ready when you are</span>
              <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-medium text-emerald-300">Run code</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Codeforce at a glance" className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active problems</p>
          <p className="mt-2 text-3xl font-bold">{problemCount}</p>
          <p className="mt-1 text-sm text-gray-600">Across strings, arrays, and more</p>
        </div>
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Upcoming contests</p>
          <p className="mt-2 text-3xl font-bold">{upcomingContestCount}</p>
          <p className="mt-1 text-sm text-gray-600">Join a timed round and test your skills</p>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-blue-700">Make progress your way</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">A simple path to your next milestone</h2>
          </div>
          <Link href="/rankings" className="text-sm font-medium text-gray-600 hover:text-black hover:underline">View rankings →</Link>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Link href="/problems" className="group rounded-2xl border bg-white p-6 transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700" aria-hidden="true">⌘</span>
            <h3 className="mt-4 font-semibold">Practice problems</h3>
            <p className="mt-2 text-sm leading-6 text-gray-600">Work through focused challenges with sample inputs and an in-browser editor.</p>
            <span className="mt-4 inline-block text-sm font-medium text-blue-700">Browse problems →</span>
          </Link>
          <Link href="/contests" className="group rounded-2xl border bg-white p-6 transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-xl text-violet-700" aria-hidden="true">◷</span>
            <h3 className="mt-4 font-semibold">Join a contest</h3>
            <p className="mt-2 text-sm leading-6 text-gray-600">Take on a timed round and solve a set of problems before time runs out.</p>
            <span className="mt-4 inline-block text-sm font-medium text-blue-700">Explore contests →</span>
          </Link>
          <Link href="/rankings" className="group rounded-2xl border bg-white p-6 transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-700" aria-hidden="true">↗</span>
            <h3 className="mt-4 font-semibold">Track your progress</h3>
            <p className="mt-2 text-sm leading-6 text-gray-600">Get accepted solutions and build your place on the community rankings.</p>
            <span className="mt-4 inline-block text-sm font-medium text-blue-700">See rankings →</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
