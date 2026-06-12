import { z } from "zod";

export const claudeAnalysisSchema = z.object({
  decision: z.enum(["apply_now", "consider", "skip"]),
  overallScore: z.number().min(0).max(100),
  skillMatchScore: z.number().min(0).max(100),
  budgetFitScore: z.number().min(0).max(100),
  nicheFitScore: z.number().min(0).max(100),
  clientQualityScore: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  redFlags: z.array(z.string()),
  missingEvidence: z.array(z.string()),
  proposalAngle: z.string().min(10),
  shortReason: z.string().min(5),
  confidence: z.number().min(0).max(100),
});

export type ClaudeAnalysisOutput = z.infer<typeof claudeAnalysisSchema>;

export const profileFormSchema = z.object({
  title: z.string().min(3),
  bio: z.string().min(20),
  mainSkills: z.array(z.string()).min(1),
  secondarySkills: z.array(z.string()),
  hourlyRate: z.number().min(1),
  preferredBudgetMin: z.number().nullable().optional(),
  preferredBudgetMax: z.number().nullable().optional(),
  preferredJobTypes: z.array(z.string()),
  preferredCategories: z.array(z.string()),
  preferredIndustries: z.array(z.string()),
  targetKeywords: z.array(z.string()),
  avoidKeywords: z.array(z.string()),
  includeCountries: z.array(z.string()),
  excludeCountries: z.array(z.string()),
  minClientSpend: z.number().nullable().optional(),
  minClientRating: z.number().min(0).max(5).nullable().optional(),
  portfolioHighlights: z.array(z.string()),
  idealJobDescription: z.string().optional(),
});

export const portfolioItemSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  url: z.string().url().optional().or(z.literal("")),
  skills: z.array(z.string()),
});

export const importFormSchema = z.object({
  keywords: z.string().min(2),
  maxOffers: z.number().min(1).max(200).default(50),
  recencyDays: z.number().min(1).max(90).optional(),
  budgetMin: z.number().optional(),
});
