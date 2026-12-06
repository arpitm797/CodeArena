ALTER TABLE "Submission" ADD COLUMN "userId" INTEGER;

CREATE INDEX "Submission_userId_status_idx" ON "Submission"("userId", "status");

ALTER TABLE "Submission"
ADD CONSTRAINT "Submission_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
