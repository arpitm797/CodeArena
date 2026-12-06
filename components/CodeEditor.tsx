"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";

const starterCode = {
  javascript: `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);

// Parse the input and write your solution here.
console.log(input.join(" "));`,
  python: `import sys

def solve():
    data = sys.stdin.buffer.read().split()
    # TODO: Parse the input and implement your solution.
    # TODO: Print the result.
    return

if __name__ == "__main__":
    solve()`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read input and write your solution here.
    string token;
    while (cin >> token) cout << token << ' ';
    return 0;
}`,
};
type CodeEditorProps = {
  problemId: number;
  sampleInput: string;
  sampleOutput: string;
};

export default function CodeEditor({
  problemId,
  sampleInput,
  sampleOutput,
}: CodeEditorProps) {
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(starterCode.javascript);
  const [input, setInput] = useState(sampleInput);
  const [output, setOutput] = useState("");

  function handleLanguageChange(
    event: React.ChangeEvent<HTMLSelectElement>
  ) {
    const newLanguage = event.target.value;

    setLanguage(newLanguage);

    const nextCode = starterCode[newLanguage as keyof typeof starterCode];
    setCode(nextCode);

    setOutput("");
  }

  async function handleRun() {
    if (!input.trim()) {
      setOutput("No input provided. Use the sample input or enter test input below.");
      return;
    }
    try {
      setOutput("Running...");

      const response = await fetch("/api/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language,
          code,
          input,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setOutput(data.error || "Something went wrong");
        return;
      }

      setOutput(data.output || "No output");
    } catch (error) {
      console.error(error);
      setOutput("Failed to connect to the server");
    }
  }
  async function handleSubmit() {
  try {
    setOutput("Submitting...");

    const response = await fetch("/api/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        problemId: problemId,
        language,
        code,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setOutput(data.error || "Submission failed");
      return;
    }

    setOutput(data.status);
  } catch (error) {
    console.error(error);
    setOutput("Failed to submit code");
  }
}

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b bg-gray-100 p-3">
        <select
          value={language}
          onChange={handleLanguageChange}
          className="rounded border bg-white px-3 py-2 text-sm"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python 3</option>
          <option value="cpp">C++</option>
        </select>

        <div className="flex gap-2">
          <button
            onClick={handleRun}
            className="rounded bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Run Code
          </button>

          <button
            onClick={handleSubmit}
            className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Submit
          </button>
        </div>
      </div>

      {/* Code Editor */}
      <Editor
        height="450px"
        language={language === "cpp" ? "cpp" : language}
        value={code}
        onChange={(value) => setCode(value ?? "")}
        theme="vs-dark"
        options={{
          minimap: {
            enabled: false,
          },
          fontSize: 14,
        }}
      />

      {/* Input */}
      <div className="border-t p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">Input</h3>
          <button type="button" onClick={() => setInput(sampleInput)} className="text-xs font-medium text-blue-700 hover:underline">Use sample</button>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter test input..."
          className="mt-2 h-24 w-full rounded border p-3 font-mono text-sm outline-none focus:ring-2"
        />
      </div>

      {sampleOutput !== "" && (
        <div className="border-t px-4 py-3 text-sm">
          <span className="font-semibold">Expected output: </span>
          <code className="whitespace-pre-wrap text-gray-700">{sampleOutput}</code>
        </div>
      )}

      {/* Output */}
      <div className="border-t bg-gray-50 p-4">
        <h3 className="text-sm font-semibold">
          Output
        </h3>

        <pre className="mt-2 min-h-12 whitespace-pre-wrap font-mono text-sm text-gray-700">
          {output || "Run your code to see the output."}
        </pre>
      </div>
    </div>
  );
}
