"use client";

import { useState } from "react";

type Problem = { id: number; title: string; difficulty: string; testCaseCount: number };
type TestResult = { index: number; passed: boolean; status: string; actual?: string; expected?: string };

export default function ProblemTester({ problem }: { problem: Problem }) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  async function runTests() {
    setRunning(true);
    setError("");
    setResults(null);
    try {
      const response = await fetch(`/api/problems/${problem.id}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not run the problem tests.");
        return;
      }
      setResults(data.results);
    } catch {
      setError("Could not reach the code runner. Please try again.");
    } finally {
      setRunning(false);
    }
  }

  const allPassed = results?.length ? results.every((result) => result.passed) : false;

  return (
    <div className="rounded-md border">
      <button type="button" onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between p-3 text-left text-sm hover:bg-gray-50">
        <span><span className="font-medium">{problem.title}</span><span className="ml-2 text-gray-500">{problem.testCaseCount} test cases</span></span>
        <span className="text-blue-700">{open ? "Close" : "Test solution"}</span>
      </button>
      {open && (
        <div className="space-y-3 border-t p-3">
          {problem.testCaseCount === 0 ? (
            <p className="text-sm text-amber-700">This problem has no saved test cases, so a solution cannot be checked.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <select value={language} onChange={(event) => setLanguage(event.target.value)} className="rounded border px-3 py-2 text-sm">
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python 3</option>
                  <option value="cpp">C++</option>
                </select>
                <button type="button" onClick={runTests} disabled={running || !code.trim()} className="rounded bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50">
                  {running ? "Running tests…" : "Run all tests"}
                </button>
              </div>
              <textarea value={code} onChange={(event) => setCode(event.target.value)} rows={8} spellCheck={false} placeholder="Paste a reference solution here…" className="w-full rounded border p-3 font-mono text-sm" />
            </>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {results && (
            <div className={`rounded-md p-3 text-sm ${allPassed ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"}`}>
              <p className="font-medium">{allPassed ? `All ${results.length} test cases passed.` : `${results.filter((result) => result.passed).length} of ${results.length} test cases passed.`}</p>
              {!allPassed && <ul className="mt-2 space-y-2">{results.filter((result) => !result.passed).map((result) => <li key={result.index} className="rounded border border-amber-200 bg-white p-2"><p>Test {result.index}: {result.status}</p>{result.expected !== undefined && <p className="mt-1">Expected: <code>{result.expected || "(empty)"}</code></p>}{result.actual !== undefined && <p>Received: <code>{result.actual || "(empty)"}</code></p>}</li>)}</ul>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
