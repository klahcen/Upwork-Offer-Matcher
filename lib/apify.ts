import { requireApifyToken } from "@/lib/env";
import { normalizeApifyOffer } from "@/lib/normalize-offer";
import { sleep } from "@/lib/utils";

const DEFAULT_ACTOR = "gio21/upwork-jobs-scraper";
const MAX_RETRIES = 2;
const REQUEST_TIMEOUT_MS = 300_000;

export type ApifyRawOffer = {
  jobId?: string;
  id?: string;
  title?: string;
  description?: string;
  contractType?: string;
  budget?: string;
  experienceLevel?: string;
  duration?: string;
  postedOn?: string;
  extraSkills?: string[];
  skills?: string[];
  proposals?: string;
  clientCountry?: string;
  clientTotalSpent?: string;
  clientRating?: number;
  clientVerified?: boolean;
  url?: string;
  jobUrl?: string;
  link?: string;
  jobLink?: string;
  category?: string;
};

export type ApifyImportParams = {
  keywords: string;
  maxOffers?: number;
  recencyDays?: number;
  budgetMin?: number;
};

export type NormalizedOffer = NonNullable<ReturnType<typeof normalizeApifyOffer>>;

function buildQuery(params: ApifyImportParams): string {
  let query = params.keywords.trim();
  if (params.budgetMin) {
    query += ` budget:$${params.budgetMin}+`;
  }
  return query;
}

async function fetchDatasetItems(
  actorId: string,
  input: Record<string, unknown>,
  attempt: number
): Promise<ApifyRawOffer[]> {
  const token = requireApifyToken();
  const actorPath = actorId.replace("/", "~");
  const url = `https://api.apify.com/v2/acts/${actorPath}/run-sync-get-dataset-items`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Apify actor failed (attempt ${attempt}, ${response.status}): ${body.slice(0, 300)}`
    );
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Apify returned unexpected response format");
  }
  return data as ApifyRawOffer[];
}

export async function runApifyImport(
  params: ApifyImportParams
): Promise<NormalizedOffer[]> {
  const actorId = process.env.APIFY_ACTOR_ID ?? DEFAULT_ACTOR;
  const maxOffers = params.maxOffers ?? 50;
  const query = buildQuery(params);

  const input: Record<string, unknown> = {
    query,
    max_jobs: maxOffers,
  };

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const items = await fetchDatasetItems(actorId, input, attempt);

      if (items.length === 0) {
        return [];
      }

      const normalized = items
        .map(normalizeApifyOffer)
        .filter((o): o is NormalizedOffer => o !== null);

      if (params.recencyDays) {
        const cutoff = Date.now() - params.recencyDays * 86_400_000;
        return normalized.filter((o) => o.postedAt.getTime() >= cutoff);
      }

      return normalized;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < MAX_RETRIES) {
        await sleep(1000 * attempt);
      }
    }
  }

  throw lastError ?? new Error("Apify import failed");
}
