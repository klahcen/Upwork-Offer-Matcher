import { Badge, decisionVariant } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  badgeLabel,
  decisionLabel,
  formatBudget,
  formatRelativeDate,
  getOfferBadges,
} from "@/lib/utils";
import type { OfferWithAnalysis } from "@/types";
import Link from "next/link";

export function OfferCard({ offer }: { offer: OfferWithAnalysis }) {
  const badges = getOfferBadges(offer, offer.analysis);

  return (
    <Card className="transition-colors hover:border-accent/40">
      <Link href={`/offers/${offer.id}`} className="block space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-text line-clamp-2">{offer.title}</h3>
          {offer.analysis && (
            <span className="font-mono text-lg font-semibold text-accent shrink-0">
              {offer.analysis.combinedScore.toFixed(0)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted">
          <span>{formatBudget(offer)}</span>
          <span>·</span>
          <span>{formatRelativeDate(offer.postedAt)}</span>
          {offer.clientCountry && (
            <>
              <span>·</span>
              <span>{offer.clientCountry}</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {offer.analysis && (
            <Badge variant={decisionVariant(offer.analysis.decision)}>
              {decisionLabel(offer.analysis.decision)}
            </Badge>
          )}
          {badges.map((b) => (
            <Badge key={b} variant="info">{badgeLabel(b)}</Badge>
          ))}
        </div>
        {offer.analysis?.shortReason && (
          <p className="text-sm text-muted line-clamp-2">{offer.analysis.shortReason}</p>
        )}
      </Link>
    </Card>
  );
}
