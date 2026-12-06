require("dotenv").config({ quiet: true });

const { randomBytes, scryptSync } = require("node:crypto");
const { Client } = require("pg");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not defined");

async function main() {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync("CodeArenaDemo123!", salt, 64).toString("hex");
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query(
      `INSERT INTO "User" ("name", "email", "passwordHash")
       VALUES ($1, $2, $3)
       ON CONFLICT ("email") DO UPDATE
       SET "name" = EXCLUDED."name", "passwordHash" = EXCLUDED."passwordHash"`,
      ["Demo User", "demo@codearena.dev", `${salt}:${hash}`]
    );
    console.log("Demo account is ready: demo@codearena.dev");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Could not create the demo account:", error.code || error.message);
  process.exitCode = 1;
});
