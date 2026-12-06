require("dotenv").config({ quiet: true });

const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { Client } = require("pg");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not defined");
const catalog = JSON.parse(readFileSync(join(__dirname, "problem-catalog.json"), "utf8"));

async function main() {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query("BEGIN");
    const titles = catalog.map((problem) => problem.title);
    await client.query('UPDATE "Problem" SET "isActive" = false WHERE NOT ("title" = ANY($1::text[]))', [titles]);

    for (const problem of catalog) {
      const sample = problem.testCases[0];
      const existing = await client.query('SELECT "id" FROM "Problem" WHERE "title" = $1 ORDER BY "id" LIMIT 1', [problem.title]);
      let problemId;
      if (existing.rowCount) {
        problemId = existing.rows[0].id;
        await client.query(
          'UPDATE "Problem" SET "description" = $1, "difficulty" = $2, "isActive" = true, "sampleInput" = $3, "sampleOutput" = $4 WHERE "id" = $5',
          [problem.description, problem.difficulty, sample.input, sample.expectedOutput, problemId]
        );
      } else {
        const inserted = await client.query(
          'INSERT INTO "Problem" ("title", "description", "difficulty", "isActive", "sampleInput", "sampleOutput") VALUES ($1, $2, $3, true, $4, $5) RETURNING "id"',
          [problem.title, problem.description, problem.difficulty, sample.input, sample.expectedOutput]
        );
        problemId = inserted.rows[0].id;
      }

      await client.query('DELETE FROM "TestCase" WHERE "problemId" = $1', [problemId]);
      for (const testCase of problem.testCases) {
        await client.query(
          'INSERT INTO "TestCase" ("input", "expectedOutput", "problemId") VALUES ($1, $2, $3)',
          [testCase.input, testCase.expectedOutput, problemId]
        );
      }
    }

    await client.query("COMMIT");
    console.log("Catalog updated. Old problems were archived; contests and submissions were preserved.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Could not sync problem catalog:", error.code || error.message);
  process.exitCode = 1;
});
