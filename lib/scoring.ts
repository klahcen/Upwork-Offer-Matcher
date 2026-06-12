import type { FreelancerProfileData, OfferData, RuleScoreBreakdown } from "@/types";

function normalize(text: string): string {
  return text.toLowerCase().trim();
}

function allProfileSkills(profile: FreelancerProfileData): string[] {
  return [...profile.mainSkills, ...profile.secondarySkills];
}

function skillOverlapScore(profile: FreelancerProfileData, offer: OfferData): number {
  if (offer.skills.length === 0) return 12;
  const profileSkills = new Set(allProfileSkills(profile).map(normalize));
  const matches = offer.skills.filter((s) => profileSkills.has(normalize(s))).length;
  return Math.round((matches / offer.skills.length) * 25);
}

function keywordOverlapScore(profile: FreelancerProfileData, offer: OfferData): number {
  const text = normalize(`${offer.title} ${offer.description}`);
  const keywords = [...profile.targetKeywords, ...profile.mainSkills.slice(0, 5)];
  if (keywords.length === 0) return 0;
  const hits = keywords.filter((kw) => text.includes(normalize(kw))).length;
  return Math.round(Math.min(hits / Math.max(keywords.length * 0.3, 1), 1) * 15);
}

function categoryMatchScore(profile: FreelancerProfileData, offer: OfferData): number {
  if (!offer.category || profile.preferredCategories.length === 0) return 5;
  const cat = normalize(offer.category);
  const match = profile.preferredCategories.some((c) => cat.includes(normalize(c)));
  return match ? 10 : 2;
}

function budgetFitScore(profile: FreelancerProfileData, offer: OfferData): number {
  const prefMin = profile.preferredBudgetMin ?? 0;
  const prefMax = profile.preferredBudgetMax ?? Infinity;

  if (offer.budgetType === "hourly") {
    const jobMin = offer.hourlyMin ?? offer.budgetMin ?? 0;
    const jobMax = offer.hourlyMax ?? offer.budgetMax ?? jobMin;
    if (profile.hourlyRate >= jobMin && profile.hourlyRate <= jobMax + 20) return 20;
    if (profile.hourlyRate >= jobMin - 15) return 14;
    return 6;
  }

  const jobBudget = offer.budgetMax ?? offer.budgetMin ?? 0;
  if (jobBudget >= prefMin && jobBudget <= prefMax) return 20;
  if (jobBudget >= prefMin * 0.7 && jobBudget <= prefMax * 1.3) return 14;
  if (jobBudget < prefMin * 0.5) return 4;
  return 10;
}

function clientQualityScore(profile: FreelancerProfileData, offer: OfferData): number {
  let score = 0;
  const minSpend = profile.minClientSpend ?? 0;
  const spend = offer.clientSpend ?? 0;
  if (spend >= minSpend) score += 5;
  else if (spend >= minSpend * 0.5) score += 3;

  const minRating = profile.minClientRating ?? 0;
  const rating = offer.clientRating ?? 0;
  if (rating >= minRating && rating >= 4.5) score += 5;
  else if (rating >= minRating) score += 4;
  else if (rating === 0) score += 2;

  if (offer.paymentVerified) score += 5;
  return Math.min(score, 15);
}

function countryEligibilityScore(profile: FreelancerProfileData, offer: OfferData): number {
  const country = offer.clientCountry ?? "";
  if (!country) return 3;
  const excluded = profile.excludeCountries.map(normalize);
  if (excluded.some((c) => country.toLowerCase().includes(c))) return -5;
  const included = profile.includeCountries.map(normalize);
  if (included.length === 0) return 5;
  if (included.some((c) => country.toLowerCase().includes(c))) return 5;
  return 1;
}

function avoidKeywordPenalty(profile: FreelancerProfileData, offer: OfferData): number {
  const text = normalize(`${offer.title} ${offer.description}`);
  const hits = profile.avoidKeywords.filter((kw) => text.includes(normalize(kw))).length;
  return -Math.min(hits * 10, 20);
}

function recencyScore(offer: OfferData): number {
  const days = (Date.now() - new Date(offer.postedAt).getTime()) / 86_400_000;
  if (days <= 1) return 10;
  if (days <= 3) return 8;
  if (days <= 7) return 6;
  if (days <= 14) return 4;
  if (days <= 30) return 2;
  return 0;
}

export function computeRuleBasedScore(
  profile: FreelancerProfileData,
  offer: OfferData
): RuleScoreBreakdown {
  const skillOverlap = skillOverlapScore(profile, offer);
  const keywordOverlap = keywordOverlapScore(profile, offer);
  const categoryMatch = categoryMatchScore(profile, offer);
  const budgetFit = budgetFitScore(profile, offer);
  const clientQuality = clientQualityScore(profile, offer);
  const countryEligibility = countryEligibilityScore(profile, offer);
  const avoidKeywordPenaltyScore = avoidKeywordPenalty(profile, offer);
  const recency = recencyScore(offer);

  const raw =
    skillOverlap +
    keywordOverlap +
    categoryMatch +
    budgetFit +
    clientQuality +
    countryEligibility +
    avoidKeywordPenaltyScore +
    recency;

  return {
    total: Math.max(0, Math.min(100, raw)),
    skillOverlap,
    keywordOverlap,
    categoryMatch,
    budgetFit,
    clientQuality,
    countryEligibility,
    avoidKeywordPenalty: avoidKeywordPenaltyScore,
    recency,
  };
}

export function combinedScore(
  ruleScore: number,
  aiScore: number,
  weights: { rule: number; ai: number } = { rule: 0.4, ai: 0.6 }
): number {
  const score = ruleScore * weights.rule + aiScore * weights.ai;
  return Math.round(Math.max(0, Math.min(100, score)) * 10) / 10;
}

export function ruleBasedDecision(score: number): "apply_now" | "consider" | "skip" {
  if (score >= 75) return "apply_now";
  if (score >= 50) return "consider";
  return "skip";
}
