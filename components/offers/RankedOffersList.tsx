import { OfferCard } from "@/components/offers/OfferCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { OfferWithAnalysis } from "@/types";

export function RankedOffersList({ offers }: { offers: OfferWithAnalysis[] }) {
  if (offers.length === 0) {
    return (
      <EmptyState
        title="No matching offers yet"
        description="Save your profile, then import offers from Settings using Apify."
        actionLabel="Import Offers"
        actionHref="/settings"
      />
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
    </div>
  );
}
