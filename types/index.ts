import type {
  AnalysisDecision,
  BudgetType,
  FreelancerProfile,
  Offer,
  OfferAnalysis,
  OfferStatus,
  PortfolioItem,
} from "@prisma/client";

export type {
  AnalysisDecision,
  BudgetType,
  FreelancerProfile,
  Offer,
  OfferAnalysis,
  OfferStatus,
  PortfolioItem,
};

export type StringArray = string[];

export type FreelancerProfileData = Omit<
  FreelancerProfile,
  | "mainSkills"
  | "secondarySkills"
  | "preferredJobTypes"
  | "preferredCategories"
  | "preferredIndustries"
  | "targetKeywords"
  | "avoidKeywords"
  | "includeCountries"
  | "excludeCountries"
  | "portfolioHighlights"
> & {
  mainSkills: StringArray;
  secondarySkills: StringArray;
  preferredJobTypes: StringArray;
  preferredCategories: StringArray;
  preferredIndustries: StringArray;
  targetKeywords: StringArray;
  avoidKeywords: StringArray;
  includeCountries: StringArray;
  excludeCountries: StringArray;
  portfolioHighlights: StringArray;
  portfolioItems?: PortfolioItemData[];
};

export type PortfolioItemData = Omit<PortfolioItem, "skills"> & {
  skills: StringArray;
};

export type OfferData = Omit<Offer, "skills"> & {
  skills: StringArray;
};

export type OfferWithAnalysis = OfferData & {
  analysis: OfferAnalysisData | null;
};

export type OfferAnalysisData = Omit<
  OfferAnalysis,
  "strengths" | "redFlags" | "missingEvidence"
> & {
  strengths: StringArray;
  redFlags: StringArray;
  missingEvidence: StringArray;
};

export type OfferAnalysisResult = {
  decision: AnalysisDecision;
  overallScore: number;
  skillMatchScore: number;
  budgetFitScore: number;
  nicheFitScore: number;
  clientQualityScore: number;
  strengths: StringArray;
  redFlags: StringArray;
  missingEvidence: StringArray;
  proposalAngle: string;
  shortReason: string;
  confidence: number;
  ruleBasedScore: number;
  aiScore: number;
  combinedScore: number;
  isFallback: boolean;
};

export type RuleScoreBreakdown = {
  total: number;
  skillOverlap: number;
  keywordOverlap: number;
  categoryMatch: number;
  budgetFit: number;
  clientQuality: number;
  countryEligibility: number;
  avoidKeywordPenalty: number;
  recency: number;
};

export type OfferSourceFilter = "all" | "live" | "demo";

export type OfferFilters = {
  offerSource?: OfferSourceFilter;
  search?: string;
  decision?: AnalysisDecision | "all";
  status?: OfferStatus | "all";
  minScore?: number;
  maxScore?: number;
  budgetMin?: number;
  budgetMax?: number;
  minClientRating?: number;
  recencyDays?: number;
  relevantOnly?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: "combinedScore" | "postedAt" | "budgetMax" | "clientRating";
  sortOrder?: "asc" | "desc";
};

export type DashboardStats = {
  totalImported: number;
  bestMatches: number;
  applyNow: number;
  consider: number;
  skip: number;
};

export type ImportParams = {
  keywords: string;
  maxOffers?: number;
  recencyDays?: number;
  budgetMin?: number;
};

export type OfferBadge =
  | "high_fit"
  | "budget_mismatch"
  | "low_client_quality"
  | "strong_niche_fit";
