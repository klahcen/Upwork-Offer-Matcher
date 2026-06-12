"use client";

import { analyzeOffer } from "@/lib/actions/analysis";
import { updateOfferStatus } from "@/lib/actions/offers";
import { Badge, Button, decisionVariant, Select } from "@/components/ui";
import {
  badgeLabel,
  decisionLabel,
  formatBudget,
  formatRelativeDate,
  getOfferBadges,
} from "@/lib/utils";
import { resolveUpworkOfferUrl } from "@/lib/upwork-url";
import type { OfferStatus, OfferWithAnalysis } from "@/types";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function OfferTable({ offers }: { offers: OfferWithAnalysis[] }) {
  const router = useRouter();
  const [analyzing, setAnalyzing] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-muted">
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Score</th>
            <th className="px-4 py-3 hidden md:table-cell">Posted</th>
            <th className="px-4 py-3 hidden lg:table-cell">Budget</th>
            <th className="px-4 py-3 hidden lg:table-cell">Client</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {offers.map((offer) => {
            const badges = getOfferBadges(offer, offer.analysis);
            const upworkUrl = resolveUpworkOfferUrl(offer);
            return (
              <tr key={offer.id} className="border-b border-border/50 hover:bg-surface/50">
                <td className="px-4 py-3">
                  <Link href={`/offers/${offer.id}`} className="font-medium text-text hover:text-accent line-clamp-1">
                    {offer.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {offer.analysis && (
                      <Badge variant={decisionVariant(offer.analysis.decision)} className="text-[10px]">
                        {decisionLabel(offer.analysis.decision)}
                      </Badge>
                    )}
                    {badges.slice(0, 2).map((b) => (
                      <Badge key={b} variant="info" className="text-[10px]">{badgeLabel(b)}</Badge>
                    ))}
                  </div>
                  {offer.analysis?.shortReason && (
                    <p className="mt-1 text-xs text-muted line-clamp-1">{offer.analysis.shortReason}</p>
                  )}
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-accent">
                  {offer.analysis?.combinedScore.toFixed(0) ?? "—"}
                </td>
                <td className="px-4 py-3 text-muted hidden md:table-cell">
                  {formatRelativeDate(offer.postedAt)}
                </td>
                <td className="px-4 py-3 text-muted hidden lg:table-cell">{formatBudget(offer)}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted">
                  {offer.clientCountry ?? "—"}
                  {offer.clientRating != null && ` · ★${offer.clientRating}`}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {upworkUrl && (
                      <a
                        href={upworkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="View on Upwork"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white hover:bg-accent/90"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={analyzing === offer.id}
                      onClick={async () => {
                        setAnalyzing(offer.id);
                        await analyzeOffer(offer.id);
                        setAnalyzing(null);
                        router.refresh();
                      }}
                    >
                      Re-analyze
                    </Button>
                    <Select
                      value={offer.status}
                      onChange={async (e) => {
                        await updateOfferStatus(offer.id, e.target.value as OfferStatus);
                        router.refresh();
                      }}
                      className="h-8 w-28 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="saved">Saved</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="applied">Applied</option>
                      <option value="skipped">Skipped</option>
                    </Select>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
