"use server";

import { db } from "@/lib/db";
import { getMinRelevanceScore } from "@/lib/relevance";
import { requireUserId } from "@/lib/session";
import { toOfferAnalysisData, toOfferData } from "@/lib/serializers";
import type { DashboardStats, OfferFilters, OfferWithAnalysis } from "@/types";
import type { AnalysisDecision, OfferStatus, Prisma } from "@prisma/client";
import { hasAnthropicKey, hasApifyToken } from "@/lib/env";

function buildWhere(userId: string, filters: OfferFilters): Prisma.OfferWhereInput {
  const where: Prisma.OfferWhereInput = { userId };
  const analysisWhere: Prisma.OfferAnalysisWhereInput = {};
  const relevantOnly = filters.relevantOnly !== false;

  if (relevantOnly) {
    analysisWhere.isRelevant = true;
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { description: { contains: filters.search } },
    ];
  }

  if (filters.decision && filters.decision !== "all") {
    analysisWhere.decision = filters.decision as AnalysisDecision;
  }

  if (filters.minScore != null) {
    analysisWhere.combinedScore = { gte: filters.minScore };
  } else if (relevantOnly) {
    analysisWhere.combinedScore = { gte: getMinRelevanceScore() };
  }

  if (filters.maxScore != null) {
    analysisWhere.combinedScore = {
      ...(analysisWhere.combinedScore as object),
      lte: filters.maxScore,
    };
  }

  if (filters.minClientRating != null) {
    where.clientRating = { gte: filters.minClientRating };
  }

  if (filters.status && filters.status !== "all") {
    where.status = filters.status as OfferStatus;
  }

  if (filters.recencyDays) {
    const since = new Date(Date.now() - filters.recencyDays * 86_400_000);
    where.postedAt = { gte: since };
  }

  if (filters.offerSource === "live") {
    where.NOT = { source: "seed" };
  } else if (filters.offerSource === "demo") {
    where.source = "seed";
  }

  if (Object.keys(analysisWhere).length > 0) {
    where.analysis = { is: analysisWhere };
  }

  return where;
}

function buildOrderBy(filters: OfferFilters): Prisma.OfferOrderByWithRelationInput {
  const order = filters.sortOrder ?? "desc";
  switch (filters.sortBy) {
    case "postedAt":
      return { postedAt: order };
    case "budgetMax":
      return { budgetMax: order };
    case "clientRating":
      return { clientRating: order };
    default:
      return { analysis: { combinedScore: order } };
  }
}

export async function getOffers(
  filters: OfferFilters = {}
): Promise<{ offers: OfferWithAnalysis[]; total: number }> {
  const userId = await requireUserId();
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 25;
  const where = buildWhere(userId, { relevantOnly: true, ...filters });

  const [offers, total] = await Promise.all([
    db.offer.findMany({
      where,
      include: { analysis: true },
      orderBy: buildOrderBy(filters),
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.offer.count({ where }),
  ]);

  return {
    offers: offers.map((o) => ({
      ...toOfferData(o),
      analysis: o.analysis ? toOfferAnalysisData(o.analysis) : null,
    })),
    total,
  };
}

export async function getOfferById(id: string): Promise<OfferWithAnalysis | null> {
  const userId = await requireUserId();
  const offer = await db.offer.findFirst({
    where: { id, userId },
    include: { analysis: true },
  });
  if (!offer) return null;
  return {
    ...toOfferData(offer),
    analysis: offer.analysis ? toOfferAnalysisData(offer.analysis) : null,
  };
}

export async function updateOfferStatus(
  offerId: string,
  status: OfferStatus
): Promise<{ success: boolean }> {
  const userId = await requireUserId();
  const offer = await db.offer.findFirst({ where: { id: offerId, userId } });
  if (!offer) return { success: false };

  await db.offer.update({ where: { id: offerId }, data: { status } });
  return { success: true };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const userId = await requireUserId();
  const offerWhere = { userId };

  const [totalImported, bestMatches, applyNow, consider, skip] = await Promise.all([
    db.offer.count({ where: offerWhere }),
    db.offerAnalysis.count({
      where: { offer: offerWhere, isRelevant: true, combinedScore: { gte: 75 } },
    }),
    db.offerAnalysis.count({ where: { offer: offerWhere, decision: "apply_now" } }),
    db.offerAnalysis.count({ where: { offer: offerWhere, decision: "consider" } }),
    db.offerAnalysis.count({ where: { offer: offerWhere, decision: "skip" } }),
  ]);

  return { totalImported, bestMatches, applyNow, consider, skip };
}

export async function getRankedOffers(limit = 10): Promise<OfferWithAnalysis[]> {
  const userId = await requireUserId();
  const offers = await db.offer.findMany({
    include: { analysis: true },
    where: {
      userId,
      NOT: { source: "seed" },
      analysis: {
        is: { isRelevant: true, combinedScore: { gte: getMinRelevanceScore() } },
      },
    },
    orderBy: { analysis: { combinedScore: "desc" } },
    take: limit,
  });

  return offers.map((o) => ({
    ...toOfferData(o),
    analysis: o.analysis ? toOfferAnalysisData(o.analysis) : null,
  }));
}

export async function getSetupStatus() {
  const userId = await requireUserId();
  const [profile, offerCount] = await Promise.all([
    db.freelancerProfile.findFirst({ where: { userId } }),
    db.offerAnalysis.count({
      where: { offer: { userId }, isRelevant: true },
    }),
  ]);

  return {
    hasProfile: !!profile,
    hasOffers: offerCount > 0,
    hasApifyToken: hasApifyToken(),
    hasAnthropicKey: hasAnthropicKey(),
  };
}
