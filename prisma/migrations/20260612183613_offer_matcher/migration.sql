/*
  Warnings:

  - You are about to drop the `IntegrationAccount` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Job` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `JobAnalysis` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SyncLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `idealJobDefinition` on the `FreelancerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `industries` on the `FreelancerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `overview` on the `FreelancerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `skills` on the `FreelancerProfile` table. All the data in the column will be lost.
  - Added the required column `bio` to the `FreelancerProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mainSkills` to the `FreelancerProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `preferredIndustries` to the `FreelancerProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `preferredJobTypes` to the `FreelancerProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `secondarySkills` to the `FreelancerProfile` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "IntegrationAccount_userId_provider_key";

-- DropIndex
DROP INDEX "Job_status_idx";

-- DropIndex
DROP INDEX "Job_postedAt_idx";

-- DropIndex
DROP INDEX "Job_externalId_key";

-- DropIndex
DROP INDEX "JobAnalysis_isRelevant_idx";

-- DropIndex
DROP INDEX "JobAnalysis_combinedScore_idx";

-- DropIndex
DROP INDEX "JobAnalysis_jobId_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "IntegrationAccount";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Job";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "JobAnalysis";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "SyncLog";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "externalId" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'apify',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "url" TEXT,
    "budgetType" TEXT NOT NULL,
    "budgetMin" REAL,
    "budgetMax" REAL,
    "hourlyMin" REAL,
    "hourlyMax" REAL,
    "skills" JSONB NOT NULL,
    "category" TEXT,
    "experienceLevel" TEXT,
    "clientCountry" TEXT,
    "clientSpend" REAL,
    "clientRating" REAL,
    "paymentVerified" BOOLEAN NOT NULL DEFAULT false,
    "proposalsCount" INTEGER,
    "postedAt" DATETIME NOT NULL,
    "rawJson" JSONB,
    "status" TEXT NOT NULL DEFAULT 'new',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "OfferAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "offerId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "overallScore" REAL NOT NULL,
    "skillMatchScore" REAL NOT NULL,
    "budgetFitScore" REAL NOT NULL,
    "nicheFitScore" REAL NOT NULL,
    "clientQualityScore" REAL NOT NULL,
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
    CONSTRAINT "OfferAnalysis_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ImportRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "keywords" TEXT NOT NULL,
    "maxOffers" INTEGER NOT NULL DEFAULT 50,
    "status" TEXT NOT NULL,
    "offersImported" INTEGER NOT NULL DEFAULT 0,
    "offersSkipped" INTEGER NOT NULL DEFAULT 0,
    "offersAnalyzed" INTEGER NOT NULL DEFAULT 0,
    "offersRelevant" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_FreelancerProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "mainSkills" JSONB NOT NULL,
    "secondarySkills" JSONB NOT NULL,
    "hourlyRate" REAL NOT NULL,
    "preferredBudgetMin" REAL,
    "preferredBudgetMax" REAL,
    "preferredJobTypes" JSONB NOT NULL,
    "preferredCategories" JSONB NOT NULL,
    "preferredIndustries" JSONB NOT NULL,
    "targetKeywords" JSONB NOT NULL,
    "avoidKeywords" JSONB NOT NULL,
    "includeCountries" JSONB NOT NULL,
    "excludeCountries" JSONB NOT NULL,
    "minClientSpend" REAL,
    "minClientRating" REAL,
    "portfolioHighlights" JSONB NOT NULL,
    "idealJobDescription" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FreelancerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_FreelancerProfile" ("avoidKeywords", "createdAt", "excludeCountries", "hourlyRate", "id", "includeCountries", "minClientRating", "minClientSpend", "portfolioHighlights", "preferredBudgetMax", "preferredBudgetMin", "preferredCategories", "targetKeywords", "title", "updatedAt", "userId") SELECT "avoidKeywords", "createdAt", "excludeCountries", "hourlyRate", "id", "includeCountries", "minClientRating", "minClientSpend", "portfolioHighlights", "preferredBudgetMax", "preferredBudgetMin", "preferredCategories", "targetKeywords", "title", "updatedAt", "userId" FROM "FreelancerProfile";
DROP TABLE "FreelancerProfile";
ALTER TABLE "new_FreelancerProfile" RENAME TO "FreelancerProfile";
CREATE UNIQUE INDEX "FreelancerProfile_userId_key" ON "FreelancerProfile"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Offer_externalId_key" ON "Offer"("externalId");

-- CreateIndex
CREATE INDEX "Offer_postedAt_idx" ON "Offer"("postedAt");

-- CreateIndex
CREATE INDEX "Offer_status_idx" ON "Offer"("status");

-- CreateIndex
CREATE UNIQUE INDEX "OfferAnalysis_offerId_key" ON "OfferAnalysis"("offerId");

-- CreateIndex
CREATE INDEX "OfferAnalysis_combinedScore_idx" ON "OfferAnalysis"("combinedScore");

-- CreateIndex
CREATE INDEX "OfferAnalysis_isRelevant_idx" ON "OfferAnalysis"("isRelevant");

-- CreateIndex
CREATE INDEX "OfferAnalysis_decision_idx" ON "OfferAnalysis"("decision");
