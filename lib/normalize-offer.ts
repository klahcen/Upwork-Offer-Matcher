import type { BudgetType, Prisma } from "@prisma/client";
import type { ApifyRawOffer } from "@/lib/apify";
import { resolveUpworkOfferUrl } from "@/lib/upwork-url";

function parseMoney(value: string): number | undefined {
  const cleaned = value.replace(/[$,]/g, "").trim();
  const kMatch = cleaned.match(/([\d.]+)\s*K\+?/i);
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000);
  const rangeMatch = cleaned.match(/([\d.]+)\s*(?:to|-)\s*([\d.]+)/i);
  if (rangeMatch) return parseFloat(rangeMatch[2]);
  const single = cleaned.match(/([\d.]+)/);
  return single ? parseFloat(single[1]) : undefined;
}

function parseBudgetRange(text: string): {
  budgetMin?: number;
  budgetMax?: number;
  hourlyMin?: number;
  hourlyMax?: number;
  budgetType: BudgetType;
} {
  const lower = text.toLowerCase();
  const budgetType: BudgetType = lower.includes("hourly") ? "hourly" : "fixed";
  const amounts = Array.from(text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)).map((m) =>
    parseFloat(m[1].replace(/,/g, ""))
  );

  if (budgetType === "hourly") {
    if (amounts.length >= 2) {
      return { hourlyMin: amounts[0], hourlyMax: amounts[1], budgetType };
    }
    if (amounts.length === 1) {
      return { hourlyMin: amounts[0], hourlyMax: amounts[0], budgetType };
    }
    return { budgetType };
  }

  if (amounts.length >= 2) {
    return { budgetMin: amounts[0], budgetMax: amounts[1], budgetType };
  }
  if (amounts.length === 1) {
    return { budgetMin: amounts[0], budgetMax: amounts[0], budgetType };
  }
  return { budgetType };
}

function parsePostedOn(postedOn?: string): Date {
  if (!postedOn) return new Date();
  const lower = postedOn.toLowerCase();
  const now = Date.now();
  const minuteMatch = lower.match(/(\d+)\s*minute/);
  if (minuteMatch) return new Date(now - Number(minuteMatch[1]) * 60_000);
  const hourMatch = lower.match(/(\d+)\s*hour/);
  if (hourMatch) return new Date(now - Number(hourMatch[1]) * 3_600_000);
  const dayMatch = lower.match(/(\d+)\s*day/);
  if (dayMatch) return new Date(now - Number(dayMatch[1]) * 86_400_000);
  const weekMatch = lower.match(/(\d+)\s*week/);
  if (weekMatch) return new Date(now - Number(weekMatch[1]) * 7 * 86_400_000);
  return new Date();
}

function parseProposalCount(proposals?: string): number | undefined {
  if (!proposals) return undefined;
  const lower = proposals.toLowerCase();
  if (lower.includes("less than")) {
    const n = lower.match(/(\d+)/);
    return n ? Number(n[1]) - 1 : 4;
  }
  const range = proposals.match(/(\d+)\s*to\s*(\d+)/i);
  if (range) return Math.round((Number(range[1]) + Number(range[2])) / 2);
  const single = proposals.match(/(\d+)/);
  return single ? Number(single[1]) : undefined;
}

export function normalizeApifyOffer(item: ApifyRawOffer): {
  externalId: string;
  source: string;
  title: string;
  description: string;
  url: string | null;
  budgetType: BudgetType;
  budgetMin: number | null;
  budgetMax: number | null;
  hourlyMin: number | null;
  hourlyMax: number | null;
  skills: string[];
  category: string | null;
  experienceLevel: string | null;
  clientCountry: string | null;
  clientSpend: number | null;
  clientRating: number | null;
  paymentVerified: boolean;
  proposalsCount: number | null;
  postedAt: Date;
  rawJson: Prisma.InputJsonValue;
} | null {
  const jobId = item.jobId ?? item.id;
  if (!jobId || !item.title || !item.description) return null;

  const contract = item.contractType ?? item.budget ?? "";
  const budget = parseBudgetRange(contract || (item.budget ?? ""));
  const externalId = `apify-${jobId}`;
  const rawUrl = item.url ?? item.jobUrl ?? item.link ?? item.jobLink ?? null;

  return {
    externalId,
    source: "apify",
    title: item.title,
    description: item.description,
    url: resolveUpworkOfferUrl({ url: rawUrl, externalId, source: "apify" }),
    budgetType: budget.budgetType,
    budgetMin: budget.budgetMin ?? null,
    budgetMax: budget.budgetMax ?? null,
    hourlyMin: budget.hourlyMin ?? null,
    hourlyMax: budget.hourlyMax ?? null,
    skills: item.extraSkills ?? item.skills ?? [],
    category: item.category ?? null,
    experienceLevel: item.experienceLevel ?? null,
    clientCountry: item.clientCountry ?? null,
    clientSpend: item.clientTotalSpent ? parseMoney(item.clientTotalSpent) ?? null : null,
    clientRating: item.clientRating ?? null,
    paymentVerified: item.clientVerified ?? false,
    proposalsCount: parseProposalCount(item.proposals) ?? null,
    postedAt: parsePostedOn(item.postedOn),
    rawJson: JSON.parse(JSON.stringify(item)) as Prisma.InputJsonValue,
  };
}
