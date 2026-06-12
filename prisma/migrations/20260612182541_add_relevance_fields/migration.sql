-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_JobAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "overallScore" REAL NOT NULL,
    "skillMatchScore" REAL NOT NULL,
    "budgetFitScore" REAL NOT NULL,
    "clientQualityScore" REAL NOT NULL,
    "nicheFitScore" REAL NOT NULL,
    "strengths" JSONB NOT NULL,
    "redFlags" JSONB NOT NULL,
    "missingEvidence" JSONB NOT NULL,
    "proposalAngle" TEXT NOT NULL,
    "shortReason" TEXT NOT NULL,
    "confidence" REAL NOT NULL,
    "ruleBasedScore" REAL NOT NULL,
    "aiScore" REAL NOT NULL,
    "combinedScore" REAL NOT NULL,
    "isRelevant" BOOLEAN NOT NULL DEFAULT true,
    "analyzedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "JobAnalysis_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_JobAnalysis" ("aiScore", "analyzedAt", "budgetFitScore", "clientQualityScore", "combinedScore", "confidence", "decision", "id", "jobId", "missingEvidence", "nicheFitScore", "overallScore", "proposalAngle", "redFlags", "ruleBasedScore", "shortReason", "skillMatchScore", "strengths") SELECT "aiScore", "analyzedAt", "budgetFitScore", "clientQualityScore", "combinedScore", "confidence", "decision", "id", "jobId", "missingEvidence", "nicheFitScore", "overallScore", "proposalAngle", "redFlags", "ruleBasedScore", "shortReason", "skillMatchScore", "strengths" FROM "JobAnalysis";
DROP TABLE "JobAnalysis";
ALTER TABLE "new_JobAnalysis" RENAME TO "JobAnalysis";
CREATE UNIQUE INDEX "JobAnalysis_jobId_key" ON "JobAnalysis"("jobId");
CREATE INDEX "JobAnalysis_combinedScore_idx" ON "JobAnalysis"("combinedScore");
CREATE INDEX "JobAnalysis_isRelevant_idx" ON "JobAnalysis"("isRelevant");
CREATE TABLE "new_SyncLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "jobsImported" INTEGER NOT NULL DEFAULT 0,
    "jobsSkipped" INTEGER NOT NULL DEFAULT 0,
    "jobsAnalyzed" INTEGER NOT NULL DEFAULT 0,
    "jobsRelevant" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);
INSERT INTO "new_SyncLog" ("completedAt", "error", "id", "jobsImported", "jobsSkipped", "provider", "startedAt", "status") SELECT "completedAt", "error", "id", "jobsImported", "jobsSkipped", "provider", "startedAt", "status" FROM "SyncLog";
DROP TABLE "SyncLog";
ALTER TABLE "new_SyncLog" RENAME TO "SyncLog";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
