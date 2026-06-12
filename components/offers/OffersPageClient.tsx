"use client";

import { OfferTable } from "@/components/offers/OfferTable";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { getOffers } from "@/lib/actions/offers";
import type { OfferFilters, OfferWithAnalysis } from "@/types";
import { useCallback, useEffect, useState } from "react";

export function OffersPageClient({
  initialOffers,
  initialTotal,
  initialFilters,
}: {
  initialOffers: OfferWithAnalysis[];
  initialTotal: number;
  initialFilters: OfferFilters;
}) {
  const [offers, setOffers] = useState(initialOffers);
  const [total, setTotal] = useState(initialTotal);
  const [filters, setFilters] = useState<OfferFilters>(initialFilters);
  const [loading, setLoading] = useState(false);

  const fetchOffers = useCallback(async (f: OfferFilters) => {
    setLoading(true);
    const result = await getOffers(f);
    setOffers(result.offers);
    setTotal(result.total);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void fetchOffers(filters), 300);
    return () => clearTimeout(timer);
  }, [filters, fetchOffers]);

  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 25;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Offers</h1>
        <p className="text-sm text-muted">
          {total} relevant offer{total !== 1 ? "s" : ""}
          {(filters.offerSource ?? "live") === "live" ? " (live Upwork imports)" : ""}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Search"
            placeholder="Search title or keyword..."
            value={filters.search ?? ""}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
        </div>
        <div className="w-full sm:w-36">
          <Select
            label="Source"
            value={filters.offerSource ?? "live"}
            onChange={(e) =>
              setFilters({
                ...filters,
                offerSource: e.target.value as OfferFilters["offerSource"],
                page: 1,
              })
            }
          >
            <option value="live">Live Upwork</option>
            <option value="demo">Demo / Seed</option>
            <option value="all">All</option>
          </Select>
        </div>
        <div className="w-full sm:w-40">
          <Select
            label="Decision"
            value={filters.decision ?? "all"}
            onChange={(e) =>
              setFilters({ ...filters, decision: e.target.value as OfferFilters["decision"], page: 1 })
            }
          >
            <option value="all">All</option>
            <option value="apply_now">Apply Now</option>
            <option value="consider">Consider</option>
            <option value="skip">Skip</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading offers...</p>
      ) : offers.length === 0 ? (
        <EmptyState
          title="No relevant offers"
          description="Import offers from Settings to get started."
          actionLabel="Go to Settings"
          actionHref="/settings"
        />
      ) : (
        <>
          <OfferTable offers={offers} />
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setFilters({ ...filters, page: page - 1 })}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setFilters({ ...filters, page: page + 1 })}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
