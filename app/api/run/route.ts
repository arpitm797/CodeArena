import { NextResponse } from "next/server";
import { z } from "zod";
import { runInDocker } from "@/lib/docker-runner";

export const maxDuration = 60;

const runCodeSchema = z.object({
  language: z.enum(["javascript", "python", "cpp"]),
  code: z.string().min(1, "Code cannot be empty"),
  input: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const result = runCodeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid request",
        },
        {
          status: 400,
        }
      );
    }

    const { language, code, input } = result.data;

    let output: string;
    let status: string | undefined;
    const runnerUrl = process.env.RUNNER_URL;
    const runnerSecret = process.env.RUNNER_SECRET;

    if (runnerUrl && runnerSecret) {
      const response = await fetch(new URL("/run", runnerUrl), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${runnerSecret}`,
        },
        body: JSON.stringify({ language, code, input }),
        signal: AbortSignal.timeout(55_000),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.error === "string" ? result.error : "The code runner rejected the request.");
      }
      const runnerResult = z.object({ output: z.string(), status: z.string() }).safeParse(result);
      if (!runnerResult.success) throw new Error("The code runner returned an invalid response.");
      output = runnerResult.data.output;
      status = runnerResult.data.status;
    } else if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Code execution is not configured yet." }, { status: 503 });
    } else {
      const judgeResult = await runInDocker(language, code, input);
      output = judgeResult.stdout || judgeResult.stderr || judgeResult.compile_output || judgeResult.status.description || "No output";
      status = judgeResult.status.description;
    }

    return NextResponse.json({ output, status });
  } catch (error) {
    console.error("Code execution failed:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Something went wrong while running the code",
      },
      {
        status: 502,
      }
    );
  }
}
