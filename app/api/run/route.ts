import { NextResponse } from "next/server";
import { z } from "zod";
import { runInDocker } from "@/lib/docker-runner";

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

    const judgeResult = await runInDocker(language, code, input);

    return NextResponse.json({
      output:
        judgeResult.stdout ||
        judgeResult.stderr ||
        judgeResult.compile_output ||
        judgeResult.status?.description ||
        "No output",
      status: judgeResult.status?.description,
    });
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
