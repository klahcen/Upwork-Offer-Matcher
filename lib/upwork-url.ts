export function isDemoOffer(offer: {
  source?: string | null;
  externalId: string;
}): boolean {
  return offer.source === "seed" || /^seed-\d+$/i.test(offer.externalId);
}

export function normalizeUpworkUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const parsed = new URL(trimmed);
      if (parsed.hostname.includes("upwork.com")) {
        return parsed.toString();
      }
      return null;
    }

    if (trimmed.startsWith("/")) {
      return `https://www.upwork.com${trimmed}`;
    }

    if (trimmed.includes("upwork.com")) {
      return `https://${trimmed.replace(/^https?:\/\//i, "")}`;
    }

    if (trimmed.startsWith("~")) {
      return `https://www.upwork.com/jobs/${trimmed}`;
    }

    if (/^jobs\//i.test(trimmed)) {
      return `https://www.upwork.com/${trimmed}`;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildUpworkJobUrl(jobId: string): string | null {
  const id = jobId.trim();
  if (!id || /^seed-/i.test(id)) return null;

  const slug = id.startsWith("~") ? id : `~${id}`;
  return `https://www.upwork.com/jobs/${slug}`;
}

export function resolveUpworkOfferUrl(offer: {
  url?: string | null;
  externalId: string;
  source?: string | null;
}): string | null {
  if (isDemoOffer(offer)) return null;

  if (offer.url) {
    const normalized = normalizeUpworkUrl(offer.url);
    if (normalized) return normalized;
  }

  if (offer.externalId.startsWith("apify-")) {
    return buildUpworkJobUrl(offer.externalId.slice("apify-".length));
  }

  return null;
}
