"use server";

import { batchAnalyzeAndRankOffers, getProfileForAnalysis } from "@/lib/actions/analysis";
import { runApifyImport } from "@/lib/apify";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { toOfferData } from "@/lib/serializers";
import { importFormSchema } from "@/lib/validations";
import type { ImportParams } from "@/types";
import { revalidatePath } from "next/cache";

export async function importOffers(
  params: ImportParams
): Promise<{
  success: boolean;
  imported: number;
  skipped: number;
  analyzed: number;
  relevant: number;
  error?: string;
}> {
  const userId = await requireUserId();
  const parsed = importFormSchema.safeParse(params);
  if (!parsed.success) {
    return {
      success: false,
      imported: 0,
      skipped: 0,
      analyzed: 0,
      relevant: 0,
      error: parsed.error.issues[0]?.message ?? "Invalid import params",
    };
  }

  const profile = await getProfileForAnalysis();
  if (!profile) {
    return {
      success: false,
      imported: 0,
      skipped: 0,
      analyzed: 0,
      relevant: 0,
      error: "Save your freelancer profile before importing offers.",
    };
  }

  const run = await db.importRun.create({
    data: {
      userId,
      keywords: parsed.data.keywords,
      maxOffers: parsed.data.maxOffers,
      status: "running",
    },
  });

  try {
    const normalized = await runApifyImport({
      keywords: parsed.data.keywords,
      maxOffers: parsed.data.maxOffers,
      recencyDays: parsed.data.recencyDays,
      budgetMin: parsed.data.budgetMin,
    });

    let imported = 0;
    let skipped = 0;
    const newEntries: Array<{ id: string; data: ReturnType<typeof toOfferData> }> = [];

    for (const item of normalized) {
      const existing = await db.offer.findFirst({
        where: {
          userId,
          OR: [{ externalId: item.externalId }, ...(item.url ? [{ url: item.url }] : [])],
        },
      });
      if (existing) {
        skipped++;
        continue;
      }

      const created = await db.offer.create({ data: { ...item, userId } });
      imported++;
      newEntries.push({ id: created.id, data: toOfferData(created) });
    }

    let analyzed = 0;
    let relevant = 0;
    if (newEntries.length > 0) {
      const rankResult = await batchAnalyzeAndRankOffers(newEntries, profile, 5);
      analyzed = rankResult.analyzed;
      relevant = rankResult.relevant;
    }

    await db.importRun.update({
      where: { id: run.id },
      data: {
        status: "success",
        offersImported: imported,
        offersSkipped: skipped,
        offersAnalyzed: analyzed,
        offersRelevant: relevant,
        completedAt: new Date(),
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/offers");
    revalidatePath("/settings");

    return { success: true, imported, skipped, analyzed, relevant };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Import failed";
    await db.importRun.update({
      where: { id: run.id },
      data: { status: "failed", error: message, completedAt: new Date() },
    });
    return {
      success: false,
      imported: 0,
      skipped: 0,
      analyzed: 0,
      relevant: 0,
      error: message,
    };
  }
}

export async function getImportRuns() {
  const userId = await requireUserId();
  return db.importRun.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    take: 20,
  });
}

export async function getApiStatus() {
  const { hasApifyToken, hasAnthropicKey } = await import("@/lib/env");
  const { checkAnthropicHealth } = await import("@/lib/anthropic");
  const anthropic = await checkAnthropicHealth();
  return {
    hasApifyToken: hasApifyToken(),
    hasAnthropicKey: hasAnthropicKey(),
    anthropic,
  };
}

export async function testAnthropicConnection() {
  const { checkAnthropicHealth } = await import("@/lib/anthropic");
  return checkAnthropicHealth();
}
