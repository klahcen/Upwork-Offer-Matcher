import { z } from "zod";

function toString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value.trim();
  if (value === null || value === undefined) return fallback;
  return String(value).trim();
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => toString(item)).filter(Boolean);
}

function toNullablePositiveNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function toNullableRating(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return null;
  const rating = num > 5 ? num / 20 : num;
  if (rating < 0 || rating > 5) return null;
  return Math.round(rating * 10) / 10;
}

function clampConfidence(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return 50;
  return Math.min(100, Math.max(0, Math.round(num)));
}

function pickField(raw: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key];
  }
  return undefined;
}

/** Coerce common AI response shapes before Zod validation. */
export function normalizeCvExtractedProfile(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object") {
    throw new Error("AI response was not a JSON object.");
  }

  const o = raw as Record<string, unknown>;

  return {
    professionalTitle: toString(
      pickField(o, "professionalTitle", "professional_title", "title")
    ),
    shortBio: toString(pickField(o, "shortBio", "short_bio", "bio")),
    mainSkills: toStringArray(pickField(o, "mainSkills", "main_skills")),
    secondarySkills: toStringArray(pickField(o, "secondarySkills", "secondary_skills")),
    hourlyRate: toNullablePositiveNumber(pickField(o, "hourlyRate", "hourly_rate")),
    budgetMin: toNullablePositiveNumber(pickField(o, "budgetMin", "budget_min")),
    budgetMax: toNullablePositiveNumber(pickField(o, "budgetMax", "budget_max")),
    preferredJobTypes: toStringArray(
      pickField(o, "preferredJobTypes", "preferred_job_types")
    ),
    preferredCategories: toStringArray(
      pickField(o, "preferredCategories", "preferred_categories")
    ),
    preferredIndustries: toStringArray(
      pickField(o, "preferredIndustries", "preferred_industries")
    ),
    targetKeywords: toStringArray(pickField(o, "targetKeywords", "target_keywords")),
    avoidKeywords: toStringArray(pickField(o, "avoidKeywords", "avoid_keywords")),
    countriesInclude: toStringArray(
      pickField(o, "countriesInclude", "countries_include")
    ),
    countriesExclude: toStringArray(
      pickField(o, "countriesExclude", "countries_exclude")
    ),
    minimumClientSpend: toNullablePositiveNumber(
      pickField(o, "minimumClientSpend", "minimum_client_spend")
    ),
    minimumClientRating: toNullableRating(
      pickField(o, "minimumClientRating", "minimum_client_rating")
    ),
    portfolioHighlights: toStringArray(
      pickField(o, "portfolioHighlights", "portfolio_highlights")
    ),
    idealJobDescription: toString(
      pickField(o, "idealJobDescription", "ideal_job_description")
    ),
    confidence: clampConfidence(pickField(o, "confidence")),
    notes: toStringArray(pickField(o, "notes")),
  };
}

const cvExtractedProfileBaseSchema = z.object({
  professionalTitle: z.string(),
  shortBio: z.string(),
  mainSkills: z.array(z.string()),
  secondarySkills: z.array(z.string()),
  hourlyRate: z.number().positive().nullable(),
  budgetMin: z.number().positive().nullable(),
  budgetMax: z.number().positive().nullable(),
  preferredJobTypes: z.array(z.string()),
  preferredCategories: z.array(z.string()),
  preferredIndustries: z.array(z.string()),
  targetKeywords: z.array(z.string()),
  avoidKeywords: z.array(z.string()),
  countriesInclude: z.array(z.string()),
  countriesExclude: z.array(z.string()),
  minimumClientSpend: z.number().positive().nullable(),
  minimumClientRating: z.number().min(0).max(5).nullable(),
  portfolioHighlights: z.array(z.string()),
  idealJobDescription: z.string(),
  confidence: z.number().min(0).max(100),
  notes: z.array(z.string()),
});

export const cvExtractedProfileSchema = cvExtractedProfileBaseSchema.transform((data) => ({
  ...data,
  professionalTitle:
    data.professionalTitle ||
    (data.mainSkills[0] ? `${data.mainSkills[0]} Specialist` : "Freelance Professional"),
  shortBio:
    data.shortBio ||
    "Professional with experience detailed in the uploaded CV. Review and refine this bio.",
}));

export type CvExtractedProfile = z.infer<typeof cvExtractedProfileSchema>;

export type ProfileFormState = {
  title: string;
  bio: string;
  mainSkills: string[];
  secondarySkills: string[];
  hourlyRate: number;
  preferredBudgetMin: number | null;
  preferredBudgetMax: number | null;
  preferredJobTypes: string[];
  preferredCategories: string[];
  preferredIndustries: string[];
  targetKeywords: string[];
  avoidKeywords: string[];
  includeCountries: string[];
  excludeCountries: string[];
  minClientSpend: number | null;
  minClientRating: number | null;
  portfolioHighlights: string[];
  idealJobDescription: string;
};

export function mapCvToFormState(
  cv: CvExtractedProfile,
  current: ProfileFormState
): ProfileFormState {
  return {
    title: cv.professionalTitle || current.title,
    bio: cv.shortBio || current.bio,
    mainSkills: cv.mainSkills.length > 0 ? cv.mainSkills : current.mainSkills,
    secondarySkills:
      cv.secondarySkills.length > 0 ? cv.secondarySkills : current.secondarySkills,
    hourlyRate: cv.hourlyRate ?? (current.hourlyRate > 0 ? current.hourlyRate : 0),
    preferredBudgetMin: cv.budgetMin ?? current.preferredBudgetMin,
    preferredBudgetMax: cv.budgetMax ?? current.preferredBudgetMax,
    preferredJobTypes:
      cv.preferredJobTypes.length > 0 ? cv.preferredJobTypes : current.preferredJobTypes,
    preferredCategories:
      cv.preferredCategories.length > 0
        ? cv.preferredCategories
        : current.preferredCategories,
    preferredIndustries:
      cv.preferredIndustries.length > 0
        ? cv.preferredIndustries
        : current.preferredIndustries,
    targetKeywords:
      cv.targetKeywords.length > 0 ? cv.targetKeywords : current.targetKeywords,
    avoidKeywords:
      cv.avoidKeywords.length > 0 ? cv.avoidKeywords : current.avoidKeywords,
    includeCountries:
      cv.countriesInclude.length > 0 ? cv.countriesInclude : current.includeCountries,
    excludeCountries:
      cv.countriesExclude.length > 0 ? cv.countriesExclude : current.excludeCountries,
    minClientSpend: cv.minimumClientSpend ?? current.minClientSpend,
    minClientRating: cv.minimumClientRating ?? current.minClientRating,
    portfolioHighlights:
      cv.portfolioHighlights.length > 0
        ? cv.portfolioHighlights
        : current.portfolioHighlights,
    idealJobDescription: cv.idealJobDescription || current.idealJobDescription,
  };
}

export function emptyProfileFormState(): ProfileFormState {
  return {
    title: "",
    bio: "",
    mainSkills: [],
    secondarySkills: [],
    hourlyRate: 0,
    preferredBudgetMin: null,
    preferredBudgetMax: null,
    preferredJobTypes: [],
    preferredCategories: [],
    preferredIndustries: [],
    targetKeywords: [],
    avoidKeywords: [],
    includeCountries: [],
    excludeCountries: [],
    minClientSpend: null,
    minClientRating: null,
    portfolioHighlights: [],
    idealJobDescription: "",
  };
}

export function profileDataToFormState(
  profile: import("@/types").FreelancerProfileData
): ProfileFormState {
  return {
    title: profile.title,
    bio: profile.bio,
    mainSkills: profile.mainSkills,
    secondarySkills: profile.secondarySkills,
    hourlyRate: profile.hourlyRate,
    preferredBudgetMin: profile.preferredBudgetMin,
    preferredBudgetMax: profile.preferredBudgetMax,
    preferredJobTypes: profile.preferredJobTypes,
    preferredCategories: profile.preferredCategories,
    preferredIndustries: profile.preferredIndustries,
    targetKeywords: profile.targetKeywords,
    avoidKeywords: profile.avoidKeywords,
    includeCountries: profile.includeCountries,
    excludeCountries: profile.excludeCountries,
    minClientSpend: profile.minClientSpend,
    minClientRating: profile.minClientRating,
    portfolioHighlights: profile.portfolioHighlights,
    idealJobDescription: profile.idealJobDescription ?? "",
  };
}
