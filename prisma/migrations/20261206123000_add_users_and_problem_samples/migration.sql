ALTER TABLE "Problem"
ADD COLUMN "sampleInput" TEXT,
ADD COLUMN "sampleOutput" TEXT;

UPDATE "Problem" AS problem
SET
    "sampleInput" = (
        SELECT "input" FROM "TestCase"
        WHERE "problemId" = problem."id"
        ORDER BY "id" ASC LIMIT 1
    ),
    "sampleOutput" = (
        SELECT "expectedOutput" FROM "TestCase"
        WHERE "problemId" = problem."id"
        ORDER BY "id" ASC LIMIT 1
    )
WHERE EXISTS (SELECT 1 FROM "TestCase" WHERE "problemId" = problem."id");

CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
