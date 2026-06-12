import type { AnalysisDecision, OfferAnalysisResult } from "@/types";

const MIN_RELEVANCE_SCORE = 50;
const PRE_FILTER_MIN_SCORE = 25;

export function getMinRelevanceScore(): number {
  return MIN_RELEVANCE_SCORE;
}

export function getPreFilterMinScore(): number {
  return PRE_FILTER_MIN_SCORE;
}

export function isRelevantAnalysis(
  decision: AnalysisDecision,
  combinedScore: number
): boolean {
  if (decision === "skip") return false;
  return combinedScore >= MIN_RELEVANCE_SCORE;
}

export function isRelevantResult(result: OfferAnalysisResult): boolean {
  return isRelevantAnalysis(result.decision, result.combinedScore);
}
