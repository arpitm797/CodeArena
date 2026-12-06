import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createContestSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(2000),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  problems: z.array(z.object({
    problemId: z.number().int().positive(),
    points: z.number().int().positive().max(100000),
  })).min(1).max(50),
});

export async function POST(request: Request) {
  try {
    const parsed = createContestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter valid contest details and select at least one problem." }, { status: 400 });
    }

    const { title, description, startTime, endTime, problems } = parsed.data;
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (end <= start) {
      return NextResponse.json({ error: "The end time must be later than the start time." }, { status: 400 });
    }

    const ids = problems.map(({ problemId }) => problemId);
    if (new Set(ids).size !== ids.length) {
      return NextResponse.json({ error: "A problem can only be added once." }, { status: 400 });
    }
    const found = await prisma.problem.findMany({ where: { id: { in: ids } }, select: { id: true } });
    if (found.length !== ids.length) {
      return NextResponse.json({ error: "One or more selected problems could not be found." }, { status: 400 });
    }

    const contest = await prisma.contest.create({
      data: {
        title,
        description,
        startTime: start,
        endTime: end,
        problems: { create: problems.map(({ problemId, points }, index) => ({ problemId, points, order: index + 1 })) },
      },
      select: { id: true },
    });
    return NextResponse.json(contest, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create the contest." }, { status: 500 });
  }
}
