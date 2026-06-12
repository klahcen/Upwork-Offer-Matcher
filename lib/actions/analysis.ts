"use server";

import {
  analyzeOfferMatch,
  batchAnalyzeOffers,
  generateProposalDraft,
} from "@/lib/anthropic";
import { db } from "@/lib/db";
import { getPreFilterMinScore, isRelevantResult } from "@/lib/relevance";
import { computeRuleBasedScore } from "@/lib/scoring";
import { requireUserId } from "@/lib/session";
import { toOfferAnalysisData, toOfferData, toProfileData } from "@/lib/serializers";
import type { FreelancerProfileData, OfferAnalysisResult, OfferData } from "@/types";
import { revalidatePath } from "next/cache";

async function getProfileOrThrow(userId: string): Promise<FreelancerProfileData> {
  const profile = await db.freelancerProfile.findFirst({
    where: { userId },
    include: { portfolioItems: true },
  });
  if (!profile) throw new Error("Save your freelancer profile before analyzing offers.");
  return toProfileData(profile);
}

export async function getProfileForAnalysis(): Promise<FreelancerProfileData | null> {
  const userId = await requireUserId();
  const profile = await db.freelancerProfile.findFirst({
    where: { userId },
    include: { portfolioItems: true },
  });
  return profile ? toProfileData(profile) : null;
}

async function persistOfferAnalysis(
  offerId: string,
  result: OfferAnalysisResult
): Promise<void> {
  const isRelevant = isRelevantResult(result);

  await db.offerAnalysis.upsert({
    where: { offerId },
    update: {
      decision: result.decision,
      overallScore: result.overallScore,
      skillMatchScore: result.skillMatchScore,
      budgetFitScore: result.budgetFitScore,
      nicheFitScore: result.nicheFitScore,
      clientQualityScore: result.clientQualityScore,
      strengths: result.strengths,
      redFlags: result.redFlags,
      missingEvidence: result.missingEvidence,
      proposalAngle: result.proposalAngle,
      shortReason: result.shortReason,
      confidence: result.confidence,
      ruleBasedScore: result.ruleBasedScore,
      aiScore: result.aiScore,
      combinedScore: result.combinedScore,
      isRelevant,
      analyzedAt: new Date(),
    },
    create: {
      offerId,
      decision: result.decision,
      overallScore: result.overallScore,
      skillMatchScore: result.skillMatchScore,
      budgetFitScore: result.budgetFitScore,
      nicheFitScore: result.nicheFitScore,
      clientQualityScore: result.clientQualityScore,
      strengths: result.strengths,
      redFlags: result.redFlags,
      missingEvidence: result.missingEvidence,
      proposalAngle: result.proposalAngle,
      shortReason: result.shortReason,
      confidence: result.confidence,
      ruleBasedScore: result.ruleBasedScore,
      aiScore: result.aiScore,
      combinedScore: result.combinedScore,
      isRelevant,
    },
  });

  if (!isRelevant) {
    await db.offer.update({ where: { id: offerId }, data: { status: "skipped" } });
  }
}

function buildPreFilterResult(
  profile: FreelancerProfileData,
  offer: OfferData
): OfferAnalysisResult {
  const breakdown = computeRuleBasedScore(profile, offer);
  return {
    decision: "skip",
    overallScore: breakdown.total,
    skillMatchScore: breakdown.skillOverlap * 4,
    budgetFitScore: breakdown.budgetFit * 5,
    clientQualityScore: breakdown.clientQuality * 6,
    nicheFitScore: breakdown.keywordOverlap * 5,
    strengths: [],
    redFlags: ["Failed pre-filter — low profile match"],
    missingEvidence: [],
    proposalAngle: "Not recommended based on profile mismatch.",
    shortReason: "Filtered: insufficient rule-based match.",
    confidence: 60,
    ruleBasedScore: breakdown.total,
    aiScore: breakdown.total,
    combinedScore: breakdown.total,
    isFallback: true,
  };
}

export async function batchAnalyzeAndRankOffers(
  entries: Array<{ id: string; data: OfferData }>,
  profile: FreelancerProfileData,
  concurrency = 3
): Promise<{ analyzed: number; relevant: number }> {
  const preFilterMin = getPreFilterMinScore();
  const toAnalyze: Array<{ id: string; data: OfferData }> = [];
  let analyzed = 0;

  for (const entry of entries) {
    const preScore = computeRuleBasedScore(profile, entry.data);
    if (preScore.total < preFilterMin) {
      await persistOfferAnalysis(entry.id, buildPreFilterResult(profile, entry.data));
      analyzed++;
      continue;
    }
    toAnalyze.push(entry);
  }

  if (toAnalyze.length > 0) {
    const results = await batchAnalyzeOffers(
      toAnalyze.map((e) => e.data),
      profile,
      concurrency
    );
    for (let i = 0; i < toAnalyze.length; i++) {
      await persistOfferAnalysis(toAnalyze[i].id, results[i]);
      analyzed++;
    }
  }

  const relevant = await db.offerAnalysis.count({
    where: { offerId: { in: entries.map((e) => e.id) }, isRelevant: true },
  });

  return { analyzed, relevant };
}

export async function analyzeOffer(
  offerId: string
): Promise<{ success: boolean; analysis?: OfferAnalysisResult; error?: string }> {
  try {
    const userId = await requireUserId();
    const [profile, offer] = await Promise.all([
      getProfileOrThrow(userId),
      db.offer.findFirst({ where: { id: offerId, userId } }),
    ]);
    if (!offer) return { success: false, error: "Offer not found" };

    const result = await analyzeOfferMatch(profile, toOfferData(offer));
    await persistOfferAnalysis(offerId, result);

    revalidatePath("/dashboard");
    revalidatePath("/offers");
    revalidatePath(`/offers/${offerId}`);

    return { success: true, analysis: result };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Analysis failed",
    };
  }
}

export async function reanalyzeAllOffers(): Promise<{
  success: boolean;
  analyzed: number;
  error?: string;
}> {
  try {
    const userId = await requireUserId();
    const profile = await getProfileOrThrow(userId);
    const offers = await db.offer.findMany({ where: { userId }, take: 100 });
    const entries = offers.map((o) => ({ id: o.id, data: toOfferData(o) }));
    const result = await batchAnalyzeAndRankOffers(entries, profile);

    revalidatePath("/dashboard");
    revalidatePath("/offers");
    revalidatePath("/settings");

    return { success: true, analyzed: result.analyzed };
  } catch (err) {
    return {
      success: false,
      analyzed: 0,
      error: err instanceof Error ? err.message : "Re-analysis failed",
    };
  }
}

export async function getProposalDraft(offerId: string): Promise<string> {
  const userId = await requireUserId();
  const profile = await getProfileOrThrow(userId);
  const offer = await db.offer.findFirst({
    where: { id: offerId, userId },
    include: { analysis: true },
  });
  if (!offer?.analysis) {
    return "Analyze this offer first.\n\nManual review required before applying.";
  }
  const analysis = toOfferAnalysisData(offer.analysis);
  return generateProposalDraft(profile, toOfferData(offer), {
    proposalAngle: analysis.proposalAngle,
    strengths: analysis.strengths,
  });
}
