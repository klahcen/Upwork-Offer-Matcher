import type { FreelancerProfileData, OfferData } from "@/types";
import { formatBudget } from "@/lib/utils";

export function buildSystemPrompt(): string {
  return `You are a freelance opportunity analyst. Evaluate whether an Upwork job offer is a genuine fit for the freelancer's profile.

Be honest and practical. Do not exaggerate fit. Explain clearly why the offer should be pursued or skipped.

Return ONLY valid JSON with no markdown or extra text:
{
  "decision": "apply_now" | "consider" | "skip",
  "overallScore": 0-100,
  "skillMatchScore": 0-100,
  "budgetFitScore": 0-100,
  "nicheFitScore": 0-100,
  "clientQualityScore": 0-100,
  "strengths": ["string"],
  "redFlags": ["string"],
  "missingEvidence": ["string"],
  "proposalAngle": "2-3 sentences on positioning",
  "shortReason": "one sentence summary",
  "confidence": 0-100
}

apply_now ≥75 with strong skill match; consider 50-74; skip <50 or major red flags.`;
}

export function buildUserPrompt(profile: FreelancerProfileData, offer: OfferData): string {
  return `FREELANCER PROFILE:
Title: ${profile.title}
Bio: ${profile.bio.slice(0, 400)}
Hourly Rate: $${profile.hourlyRate}/hr
Budget Range: $${profile.preferredBudgetMin?.toLocaleString() ?? "?"}–$${profile.preferredBudgetMax?.toLocaleString() ?? "?"}
Main Skills: ${profile.mainSkills.join(", ")}
Secondary Skills: ${profile.secondarySkills.join(", ")}
Job Types: ${profile.preferredJobTypes.join(", ")}
Categories: ${profile.preferredCategories.join(", ")}
Industries: ${profile.preferredIndustries.join(", ")}
Target Keywords: ${profile.targetKeywords.join(", ")}
Avoid Keywords: ${profile.avoidKeywords.join(", ")}
Countries: include ${profile.includeCountries.join(", ") || "any"}, exclude ${profile.excludeCountries.join(", ") || "none"}
Min Client Spend: $${profile.minClientSpend?.toLocaleString() ?? "N/A"}
Min Client Rating: ${profile.minClientRating ?? "N/A"}
Portfolio: ${profile.portfolioHighlights.join("; ")}
Ideal Job: ${profile.idealJobDescription ?? "Not specified"}

JOB OFFER:
Title: ${offer.title}
Budget: ${formatBudget(offer)}
Category: ${offer.category ?? "Unknown"}
Experience: ${offer.experienceLevel ?? "Unknown"}
Skills: ${offer.skills.join(", ")}
Client: ${offer.clientCountry ?? "Unknown"}, spend $${offer.clientSpend?.toLocaleString() ?? "?"}, rating ${offer.clientRating ?? "N/A"}
Payment Verified: ${offer.paymentVerified ? "Yes" : "No"}
Proposals: ${offer.proposalsCount ?? "Unknown"}
Posted: ${new Date(offer.postedAt).toISOString().split("T")[0]}
Description: ${offer.description.slice(0, 900)}

Evaluate fit. Return JSON only.`;
}

export function buildCvExtractionSystemPrompt(): string {
  return `You are an expert freelancer profile extraction assistant.
Your task is to read a CV/resume and convert it into a structured freelancer marketplace profile.
You must extract only what is supported by the CV.
Do not invent experience, tools, rates, clients, or achievements.
If a field is uncertain, leave it empty or conservative.
Write the profile to be useful for freelance opportunity matching.

Return ONLY valid JSON with no markdown, code fences, or extra text.

Schema:
{
  "professionalTitle": "string",
  "shortBio": "string",
  "mainSkills": ["string"],
  "secondarySkills": ["string"],
  "hourlyRate": number | null,
  "budgetMin": number | null,
  "budgetMax": number | null,
  "preferredJobTypes": ["string"],
  "preferredCategories": ["string"],
  "preferredIndustries": ["string"],
  "targetKeywords": ["string"],
  "avoidKeywords": ["string"],
  "countriesInclude": ["string"],
  "countriesExclude": ["string"],
  "minimumClientSpend": number | null,
  "minimumClientRating": number | null,
  "portfolioHighlights": ["string"],
  "idealJobDescription": "string",
  "confidence": number,
  "notes": ["string"]
}

Rules:
- Use null (not 0) for unknown numeric fields
- Use empty arrays [] when no evidence exists
- confidence is an integer 0-100 reflecting CV completeness
- notes[] lists uncertainties, gaps, or conservative assumptions`;
}

export function buildCvExtractionUserPrompt(cvText: string): string {
  return `Extract a freelancer marketplace profile from the following CV/resume text.

Rules:
- Be factual and conservative
- Do not invent credentials, rates, or tools not evidenced in the CV
- confidence reflects how complete and clear the CV is (0-100)
- notes should list any assumptions or missing information

CV TEXT:
${cvText}

Return JSON only.`;
}
