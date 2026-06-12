import { OffersPageClient } from "@/components/offers/OffersPageClient";
import { getOffers } from "@/lib/actions/offers";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const filters = {
    page: 1,
    pageSize: 25,
    sortBy: "combinedScore" as const,
    sortOrder: "desc" as const,
    offerSource: "live" as const,
  };
  const { offers, total } = await getOffers(filters);
  return <OffersPageClient initialOffers={offers} initialTotal={total} initialFilters={filters} />;
}
