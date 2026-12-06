"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ProblemTester from "./ProblemTester";

type ProblemOption = { id: number; title: string; difficulty: string; testCaseCount: number };

export default function CreateContestForm({ problems }: { problems: ProblemOption[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function toggleProblem(id: number) {
    setSelected((current) => current.includes(id)
      ? current.filter((problemId) => problemId !== id)
      : [...current, id]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const startTime = new Date(String(form.get("startTime")));
    const endTime = new Date(String(form.get("endTime")));
    if (selected.length === 0) {
      setError("Choose at least one problem for the contest.");
      return;
    }
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime()) || endTime <= startTime) {
      setError("The end time must be later than the start time.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/contests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          problems: selected.map((problemId, index) => ({ problemId, points: 500 * (index + 1) })),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not create the contest.");
        return;
      }
      router.push(`/contests/${result.id}`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <label className="block">
        <span className="text-sm font-medium">Contest name</span>
        <input name="title" required maxLength={100} className="mt-2 w-full rounded-md border px-3 py-2" placeholder="Weekend Challenge #1" />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Description</span>
        <textarea name="description" required maxLength={2000} rows={4} className="mt-2 w-full rounded-md border px-3 py-2" placeholder="What should participants know about this round?" />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">Starts</span>
          <input name="startTime" type="datetime-local" required className="mt-2 w-full rounded-md border px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Ends</span>
          <input name="endTime" type="datetime-local" required className="mt-2 w-full rounded-md border px-3 py-2" />
        </label>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Problems</legend>
        <p className="mt-1 text-sm text-gray-500">Selected problems appear in the order you choose them. Points increase by 500 for each problem.</p>
        {problems.length === 0 ? (
          <p className="mt-3 rounded-md border p-4 text-sm text-gray-600">There are no problems to add yet.</p>
        ) : (
          <div className="mt-3 divide-y rounded-md border">
            {problems.map((problem) => {
              const order = selected.indexOf(problem.id);
              return (
                <label key={problem.id} className="flex cursor-pointer items-center gap-3 p-3 hover:bg-gray-50">
                  <input type="checkbox" checked={order !== -1} onChange={() => toggleProblem(problem.id)} />
                  <span className="min-w-0 flex-1"><span className="font-medium">{problem.title}</span><span className="ml-2 text-sm text-gray-500">{problem.difficulty}</span></span>
                  {order !== -1 && <span className="text-sm text-gray-600">{String.fromCharCode(65 + order)} · {500 * (order + 1)} pts</span>}
                </label>
              );
            })}
          </div>
        )}
      </fieldset>
      {selected.length > 0 && (
        <section className="rounded-lg border p-4">
          <h2 className="font-semibold">Test selected problems</h2>
          <p className="mt-1 text-sm text-gray-600">Run a reference solution against each problem’s saved test cases. Test runs are not submitted or saved.</p>
          <div className="mt-3 space-y-3">
            {selected.map((id) => {
              const problem = problems.find((item) => item.id === id);
              if (!problem) return null;
              return <ProblemTester key={id} problem={problem} />;
            })}
          </div>
        </section>
      )}
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={saving || problems.length === 0} className="rounded-md bg-black px-5 py-2.5 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50">
        {saving ? "Creating…" : "Create contest"}
      </button>
    </form>
  );
}
