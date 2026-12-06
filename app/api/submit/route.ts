import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { runInDocker } from "@/lib/docker-runner";
import { getCurrentUser } from "@/lib/auth";

const submitSchema = z.object({
  problemId: z.number(),
  contestId: z.number().optional(),
  participantName: z.string().min(1).max(30).optional(),
  language: z.enum(["javascript", "python", "cpp"]),
  code: z.string().min(1, "Code cannot be empty"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const result = submitSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid submission",
        },
        {
          status: 400,
        }
      );
    }

    const {
      problemId,
      contestId,
      participantName,
      language,
      code,
    } = result.data;

    // Get problem and test cases
    const problem = await prisma.problem.findUnique({
      where: {
        id: problemId,
      },
      include: {
        testCases: true,
      },
    });

    if (!problem) {
      return NextResponse.json(
        {
          error: "Problem not found",
        },
        {
          status: 404,
        }
      );
    }

    if (problem.testCases.length === 0) {
      return NextResponse.json(
        {
          error: "No test cases found",
        },
        {
          status: 400,
        }
      );
    }

    // Validate the contest window if this is a contest submission
    if (contestId !== undefined) {
      const contest = await prisma.contest.findUnique({
        where: {
          id: contestId,
        },
        include: {
          problems: {
            where: {
              problemId,
            },
          },
        },
      });

      if (!contest) {
        return NextResponse.json(
          {
            error: "Contest not found",
          },
          {
            status: 404,
          }
        );
      }

      if (contest.problems.length === 0) {
        return NextResponse.json(
          {
            error: "Problem is not part of this contest",
          },
          {
            status: 400,
          }
        );
      }

      const now = new Date();

      if (now < contest.startTime) {
        return NextResponse.json(
          {
            error: "Contest has not started yet",
          },
          {
            status: 400,
          }
        );
      }

      if (now > contest.endTime) {
        return NextResponse.json(
          {
            error: "Contest has already ended",
          },
          {
            status: 400,
          }
        );
      }
    }

    let finalStatus = "Accepted";

    // Run code against every test case
    for (const testCase of problem.testCases) {
      let judgeResult;
      try {
        judgeResult = await runInDocker(language, code, testCase.input);
      } catch (error) {
        console.error("Code submission execution failed:", error);
        return NextResponse.json(
          { error: error instanceof Error ? error.message : "Docker could not execute this submission." },
          { status: 503 }
        );
      }

      // Runtime error / compilation error / timeout
      if (judgeResult.status?.id !== 3) {
        finalStatus =
          judgeResult.status?.description ||
          "Execution Error";

        break;
      }

      const actualOutput =
        (judgeResult.stdout || "").trim();

      const expectedOutput =
        testCase.expectedOutput.trim();

      if (actualOutput !== expectedOutput) {
        finalStatus = "Wrong Answer";
        break;
      }
    }

    // Save submission
    const user = await getCurrentUser();
    const submission = await prisma.submission.create({
      data: {
        problemId,
        contestId: contestId ?? null,
        participantName: user?.name || participantName?.trim() || "guest",
        userId: user?.id ?? null,
        language,
        code,
        status: finalStatus,
      },
    });

    return NextResponse.json({
      id: submission.id,
      status: finalStatus,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Something went wrong while submitting",
      },
      {
        status: 500,
      }
    );
  }
}
