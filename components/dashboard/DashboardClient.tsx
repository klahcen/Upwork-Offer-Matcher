"use client";

import { RankedOffersList } from "@/components/offers/RankedOffersList";
import { StatsCard } from "@/components/dashboard/StatsCard";
import type { DashboardStats, OfferWithAnalysis } from "@/types";
import { Briefcase, CheckCircle, HelpCircle, SkipForward, Star } from "lucide-react";

export function DashboardClient({
  stats,
  offers,
}: {
  stats: DashboardStats;
  offers: OfferWithAnalysis[];
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Dashboard</h1>
        <p className="text-sm text-muted">Best matching Upwork offers ranked against your profile.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatsCard title="Imported" value={stats.totalImported} icon={Briefcase} accent="accent" />
        <StatsCard title="Best Matches" value={stats.bestMatches} icon={Star} accent="success" />
        <StatsCard title="Apply Now" value={stats.applyNow} icon={CheckCircle} accent="success" />
        <StatsCard title="Consider" value={stats.consider} icon={HelpCircle} accent="warning" />
        <StatsCard title="Skip" value={stats.skip} icon={SkipForward} accent="danger" />
      </div>

      <RankedOffersList offers={offers} />
    </div>
  );
}
