import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { runInDocker } from "@/lib/docker-runner";

const testSchema = z.object({
  language: z.enum(["javascript", "python", "cpp"]),
  code: z.string().min(1).max(50000),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const problemId = Number(id);
    if (!Number.isInteger(problemId) || problemId < 1) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    const parsed = testSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Choose a language and provide a solution to test." }, { status: 400 });
    }

    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      select: { testCases: { select: { input: true, expectedOutput: true }, orderBy: { id: "asc" } } },
    });
    if (!problem) return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    if (problem.testCases.length === 0) {
      return NextResponse.json({ error: "This problem has no saved test cases." }, { status: 400 });
    }
    const results = [];
    for (const [index, testCase] of problem.testCases.entries()) {
      const judged = await runInDocker(parsed.data.language, parsed.data.code, testCase.input);
      const status = judged.status?.description || "Execution error";
      const actual = (judged.stdout || "").trim();
      const expected = testCase.expectedOutput.trim();
      const executed = judged.status?.id === 3;
      results.push({
        index: index + 1,
        passed: executed && actual === expected,
        status: executed ? (actual === expected ? "Passed" : "Wrong answer") : status,
        ...(executed && actual !== expected ? { actual, expected } : {}),
      });
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Problem test run failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not run the problem tests." },
      { status: 502 }
    );
  }
}
