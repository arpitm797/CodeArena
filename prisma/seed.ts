import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../lib/passwords";
import catalog from "./problem-catalog.json";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not defined");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const passwordHash = await hashPassword("CodeArenaDemo123!");
  await prisma.user.upsert({
    where: { email: "demo@codearena.dev" },
    update: { name: "Demo User", passwordHash },
    create: { name: "Demo User", email: "demo@codearena.dev", passwordHash },
  });

  const activeTitles = catalog.map((problem) => problem.title);
  await prisma.problem.updateMany({
    where: { title: { notIn: activeTitles } },
    data: { isActive: false },
  });

  for (const problem of catalog) {
    const existing = await prisma.problem.findFirst({ where: { title: problem.title } });
    const data = {
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      isActive: true,
      sampleInput: problem.testCases[0]?.input ?? null,
      sampleOutput: problem.testCases[0]?.expectedOutput ?? null,
    };
    const record = existing
      ? await prisma.problem.update({ where: { id: existing.id }, data })
      : await prisma.problem.create({ data });

    await prisma.testCase.deleteMany({ where: { problemId: record.id } });
    await prisma.testCase.createMany({
      data: problem.testCases.map((testCase) => ({ ...testCase, problemId: record.id })),
    });
  }

  console.log("Demo account and four-problem catalog are ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
