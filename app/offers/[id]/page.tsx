import { OfferDetailClient } from "@/components/offers/OfferDetailClient";
import { EmptyState } from "@/components/ui/EmptyState";
import { getOfferById } from "@/lib/actions/offers";

export const dynamic = "force-dynamic";

export default async function OfferDetailPage({ params }: { params: { id: string } }) {
  const offer = await getOfferById(params.id);
  if (!offer) {
    return (
      <EmptyState
        title="Offer not found"
        description="This offer may have been removed."
        actionLabel="Back to Offers"
        actionHref="/offers"
      />
    );
  }
  return <OfferDetailClient offer={offer} />;
}
