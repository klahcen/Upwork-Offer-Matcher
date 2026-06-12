/*
  Dev migration: clears existing single-user data and applies auth schema.
*/

PRAGMA foreign_keys=OFF;

DELETE FROM "OfferAnalysis";
DELETE FROM "Offer";
DELETE FROM "ImportRun";
DELETE FROM "PortfolioItem";
DELETE FROM "FreelancerProfile";
DELETE FROM "SavedSearch";
DELETE FROM "User";

PRAGMA defer_foreign_keys=ON;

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
    "generatedFromCv" BOOLEAN NOT NULL DEFAULT false,
    "lastCvImportAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FreelancerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
DROP TABLE "FreelancerProfile";
ALTER TABLE "new_FreelancerProfile" RENAME TO "FreelancerProfile";
CREATE UNIQUE INDEX "FreelancerProfile_userId_key" ON "FreelancerProfile"("userId");

CREATE TABLE "new_ImportRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "keywords" TEXT NOT NULL,
    "maxOffers" INTEGER NOT NULL DEFAULT 50,
    "status" TEXT NOT NULL,
    "offersImported" INTEGER NOT NULL DEFAULT 0,
    "offersSkipped" INTEGER NOT NULL DEFAULT 0,
    "offersAnalyzed" INTEGER NOT NULL DEFAULT 0,
    "offersRelevant" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    CONSTRAINT "ImportRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
DROP TABLE "ImportRun";
ALTER TABLE "new_ImportRun" RENAME TO "ImportRun";
CREATE INDEX "ImportRun_userId_idx" ON "ImportRun"("userId");

CREATE TABLE "new_Offer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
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
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Offer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
DROP TABLE "Offer";
ALTER TABLE "new_Offer" RENAME TO "Offer";
CREATE INDEX "Offer_userId_idx" ON "Offer"("userId");
CREATE INDEX "Offer_postedAt_idx" ON "Offer"("postedAt");
CREATE INDEX "Offer_status_idx" ON "Offer"("status");
CREATE UNIQUE INDEX "Offer_userId_externalId_key" ON "Offer"("userId", "externalId");

CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
