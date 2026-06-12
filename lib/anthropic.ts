import Anthropic from "@anthropic-ai/sdk";
import { formatAnthropicError } from "@/lib/anthropic-errors";
import { getAnthropicModel, hasAnthropicKey } from "@/lib/env";
import type {
  AnalysisDecision,
  FreelancerProfileData,
  OfferAnalysisResult,
  OfferData,
} from "@/types";
import {
  buildCvExtractionSystemPrompt,
  buildCvExtractionUserPrompt,
  buildSystemPrompt,
  buildUserPrompt,
} from "@/lib/prompts";
import {
  cvExtractedProfileSchema,
  normalizeCvExtractedProfile,
  type CvExtractedProfile,
} from "@/lib/schemas/profile-import";
import { claudeAnalysisSchema } from "@/lib/validations";
import { requireAnthropicKey } from "@/lib/env";
import {
  combinedScore,
  computeRuleBasedScore,
  ruleBasedDecision,
} from "@/lib/scoring";
import { sleep } from "@/lib/utils";

const TIMEOUT_MS = 30_000;

function getClient(): Anthropic | null {
  if (!hasAnthropicKey()) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found");
  return JSON.parse(candidate.slice(start, end + 1));
}

function buildFallbackResult(
  profile: FreelancerProfileData,
  offer: OfferData
): OfferAnalysisResult {
  const breakdown = computeRuleBasedScore(profile, offer);
  const decision = ruleBasedDecision(breakdown.total);

  return {
    decision,
    overallScore: breakdown.total,
    skillMatchScore: breakdown.skillOverlap * 4,
    budgetFitScore: breakdown.budgetFit * 5,
    clientQualityScore: breakdown.clientQuality * 6,
    nicheFitScore: breakdown.keywordOverlap * 5,
    strengths: breakdown.skillOverlap >= 15 ? ["Strong skill overlap detected"] : [],
    redFlags:
      breakdown.avoidKeywordPenalty < 0
        ? ["Offer contains avoided keywords from your profile"]
        : [],
    missingEvidence: ["AI unavailable — review portfolio fit manually"],
    proposalAngle:
      "Highlight your most relevant projects and quantify outcomes in the first two sentences.",
    shortReason: "Rule-based assessment (AI unavailable or response invalid).",
    confidence: 40,
    ruleBasedScore: breakdown.total,
    aiScore: breakdown.total,
    combinedScore: breakdown.total,
    isFallback: true,
  };
}

async function callClaude(
  client: Anthropic,
  profile: FreelancerProfileData,
  offer: OfferData
): Promise<OfferAnalysisResult | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await client.messages.create(
      {
        model: getAnthropicModel(),
        max_tokens: 1024,
        system: buildSystemPrompt(),
        messages: [{ role: "user", content: buildUserPrompt(profile, offer) }],
      },
      { signal: controller.signal }
    );

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") return null;

    const parsed = claudeAnalysisSchema.parse(extractJson(textBlock.text));
    const breakdown = computeRuleBasedScore(profile, offer);
    const aiScore = parsed.overallScore;
    const merged = combinedScore(breakdown.total, aiScore);

    return {
      decision: parsed.decision as AnalysisDecision,
      overallScore: parsed.overallScore,
      skillMatchScore: parsed.skillMatchScore,
      budgetFitScore: parsed.budgetFitScore,
      nicheFitScore: parsed.nicheFitScore,
      clientQualityScore: parsed.clientQualityScore,
      strengths: parsed.strengths,
      redFlags: parsed.redFlags,
      missingEvidence: parsed.missingEvidence,
      proposalAngle: parsed.proposalAngle,
      shortReason: parsed.shortReason,
      confidence: parsed.confidence,
      ruleBasedScore: breakdown.total,
      aiScore,
      combinedScore: merged,
      isFallback: false,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function parseCvProfileResponse(text: string): CvExtractedProfile {
  const raw = extractJson(text);
  const normalized = normalizeCvExtractedProfile(raw);
  const parsed = cvExtractedProfileSchema.safeParse(normalized);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path.join(".") || "response";
    throw new Error(`AI profile response failed validation at ${path}.`);
  }

  return parsed.data;
}

async function callClaudeForCv(
  client: Anthropic,
  cvText: string
): Promise<CvExtractedProfile> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await client.messages.create(
      {
        model: getAnthropicModel(),
        max_tokens: 4096,
        system: buildCvExtractionSystemPrompt(),
        messages: [
          { role: "user", content: buildCvExtractionUserPrompt(cvText) },
          { role: "assistant", content: "{" },
        ],
      },
      { signal: controller.signal }
    );

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("Anthropic returned an empty response.");
    }

    return parseCvProfileResponse(`{${textBlock.text}`);
  } catch (err) {
    throw new Error(formatAnthropicError(err, "CV analysis"));
  } finally {
    clearTimeout(timer);
  }
}

export async function checkAnthropicHealth(): Promise<{
  configured: boolean;
  ok: boolean;
  message: string;
}> {
  if (!hasAnthropicKey()) {
    return {
      configured: false,
      ok: false,
      message: "ANTHROPIC_API_KEY is not set in .env.",
    };
  }

  const client = getClient();
  if (!client) {
    return {
      configured: false,
      ok: false,
      message: "ANTHROPIC_API_KEY is not set in .env.",
    };
  }

  try {
    await client.messages.create({
      model: getAnthropicModel(),
      max_tokens: 8,
      messages: [{ role: "user", content: "ping" }],
    });
    return {
      configured: true,
      ok: true,
      message: "Connected — API key is valid and has credits.",
    };
  } catch (err) {
    return {
      configured: true,
      ok: false,
      message: formatAnthropicError(err, "Anthropic connection test"),
    };
  }
}

export async function extractProfileFromCv(cvText: string): Promise<CvExtractedProfile> {
  requireAnthropicKey();
  const client = getClient();
  if (!client) {
    throw new Error("ANTHROPIC_API_KEY is not configured.");
  }

  try {
    return await callClaudeForCv(client, cvText);
  } catch (firstError) {
    await sleep(500);
    try {
      return await callClaudeForCv(client, cvText);
    } catch {
      throw firstError instanceof Error
        ? firstError
        : new Error("Could not parse profile from CV. Try a clearer resume file.");
    }
  }
}

export async function analyzeOfferMatch(
  profile: FreelancerProfileData,
  offer: OfferData
): Promise<OfferAnalysisResult> {
  const client = getClient();
  if (!client) return buildFallbackResult(profile, offer);

  let result = await callClaude(client, profile, offer);
  if (!result) {
    await sleep(500);
    result = await callClaude(client, profile, offer);
  }

  return result ?? buildFallbackResult(profile, offer);
}

export async function batchAnalyzeOffers(
  offers: OfferData[],
  profile: FreelancerProfileData,
  concurrency = 3
): Promise<OfferAnalysisResult[]> {
  const results: OfferAnalysisResult[] = [];
  let index = 0;

  async function worker() {
    while (index < offers.length) {
      const current = index++;
      results[current] = await analyzeOfferMatch(profile, offers[current]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, offers.length) }, () => worker())
  );
  return results;
}

export function generateProposalDraft(
  profile: FreelancerProfileData,
  offer: OfferData,
  analysis: Pick<OfferAnalysisResult, "proposalAngle" | "strengths">
): string {
  const skills = [...profile.mainSkills, ...profile.secondarySkills];
  const relevantSkills = offer.skills
    .filter((s) => skills.some((ps) => ps.toLowerCase() === s.toLowerCase()))
    .slice(0, 4);

  return `Hi — I'd love to help with "${offer.title}".

${analysis.proposalAngle}

Relevant experience:
${profile.portfolioHighlights.slice(0, 2).map((h) => `• ${h}`).join("\n") || "• See my portfolio for comparable work"}
${relevantSkills.length > 0 ? `\nMatching skills: ${relevantSkills.join(", ")}` : ""}

${analysis.strengths.length > 0 ? `Why I'm a strong fit:\n${analysis.strengths.map((s) => `• ${s}`).join("\n")}` : ""}

— ${profile.title}

---
Manual review required before applying.`;
}
