import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OfferAnalysisData, OfferBadge, OfferData } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

export function formatBudget(
  offer: Pick<
    OfferData,
    "budgetMin" | "budgetMax" | "budgetType" | "hourlyMin" | "hourlyMax"
  >
): string {
  if (offer.budgetType === "hourly") {
    const min = offer.hourlyMin ?? offer.budgetMin;
    const max = offer.hourlyMax ?? offer.budgetMax;
    if (min != null && max != null) return `$${min}–$${max}/hr`;
    if (min != null) return `$${min}/hr`;
    if (max != null) return `Up to $${max}/hr`;
    return "Hourly (not specified)";
  }
  const { budgetMin, budgetMax } = offer;
  if (budgetMin != null && budgetMax != null) {
    return `$${budgetMin.toLocaleString()}–$${budgetMax.toLocaleString()}`;
  }
  if (budgetMin != null) return `$${budgetMin.toLocaleString()}+`;
  if (budgetMax != null) return `Up to $${budgetMax.toLocaleString()}`;
  return "Budget not specified";
}

export function formatRelativeDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = Date.now() - d.getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return d.toLocaleDateString();
}

export function getOfferBadges(
  offer: OfferData,
  analysis: OfferAnalysisData | null
): OfferBadge[] {
  const badges: OfferBadge[] = [];
  if (!analysis) return badges;
  if (analysis.combinedScore >= 80) badges.push("high_fit");
  if (analysis.budgetFitScore < 40) badges.push("budget_mismatch");
  if (analysis.clientQualityScore < 50) badges.push("low_client_quality");
  if (analysis.nicheFitScore >= 80) badges.push("strong_niche_fit");
  return badges;
}

export function badgeLabel(badge: OfferBadge): string {
  const labels: Record<OfferBadge, string> = {
    high_fit: "High Fit",
    budget_mismatch: "Budget Mismatch",
    low_client_quality: "Low Client Quality",
    strong_niche_fit: "Strong Niche Fit",
  };
  return labels[badge];
}

export function decisionLabel(decision: string): string {
  const labels: Record<string, string> = {
    apply_now: "Apply Now",
    consider: "Consider",
    skip: "Skip",
  };
  return labels[decision] ?? decision;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
