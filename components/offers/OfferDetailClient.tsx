"use client";

import { analyzeOffer, getProposalDraft } from "@/lib/actions/analysis";
import { updateOfferStatus } from "@/lib/actions/offers";
import { Badge, Button, Card, CardTitle, decisionVariant, Select } from "@/components/ui";
import {
  badgeLabel,
  decisionLabel,
  formatBudget,
  formatRelativeDate,
  getOfferBadges,
} from "@/lib/utils";
import { isDemoOffer, resolveUpworkOfferUrl } from "@/lib/upwork-url";
import type { OfferStatus, OfferWithAnalysis } from "@/types";
import { ChevronDown, ChevronUp, Copy, ExternalLink, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function OfferDetailClient({ offer: initial }: { offer: OfferWithAnalysis }) {
  const router = useRouter();
  const [offer, setOffer] = useState(initial);
  const [analyzing, setAnalyzing] = useState(false);
  const [proposal, setProposal] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState({ strengths: true, redFlags: true, missingEvidence: false });

  const analysis = offer.analysis;
  const badges = getOfferBadges(offer, analysis);
  const upworkUrl = resolveUpworkOfferUrl(offer);
  const isDemo = isDemoOffer(offer);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">{offer.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {formatBudget(offer)} · {formatRelativeDate(offer.postedAt)}
            {offer.clientCountry && ` · ${offer.clientCountry}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {upworkUrl && (
            <a
              href={upworkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent/90"
            >
              <ExternalLink className="h-4 w-4" />
              View on Upwork
            </a>
          )}
          <Button variant="secondary" loading={analyzing} onClick={async () => {
            setAnalyzing(true);
            await analyzeOffer(offer.id);
            setAnalyzing(false);
            router.refresh();
          }}>
            <RefreshCw className="h-4 w-4" />
            Re-analyze
          </Button>
          <Select value={offer.status} onChange={async (e) => {
            await updateOfferStatus(offer.id, e.target.value as OfferStatus);
            setOffer({ ...offer, status: e.target.value as OfferStatus });
            router.refresh();
          }} className="w-36">
            <option value="new">New</option>
            <option value="saved">Saved</option>
            <option value="reviewing">Reviewing</option>
            <option value="applied">Applied</option>
            <option value="skipped">Skipped</option>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle className="mb-3">Offer Details</CardTitle>
          <div className="space-y-2 text-sm text-muted">
            <p><span className="text-text font-medium">Skills:</span> {offer.skills.join(", ")}</p>
            <p><span className="text-text font-medium">Category:</span> {offer.category ?? "—"}</p>
            <p><span className="text-text font-medium">Experience:</span> {offer.experienceLevel ?? "—"}</p>
            <p><span className="text-text font-medium">Client spend:</span> ${offer.clientSpend?.toLocaleString() ?? "?"}</p>
            <p><span className="text-text font-medium">Proposals:</span> {offer.proposalsCount ?? "Unknown"}</p>
            {upworkUrl ? (
              <a
                href={upworkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:underline break-all"
              >
                {upworkUrl}
              </a>
            ) : isDemo ? (
              <div className="space-y-2 rounded-lg border border-warning/30 bg-warning/10 p-3">
                <p className="text-sm text-text">
                  This is demo seed data — it has no real Upwork listing.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/offers"
                    className="inline-flex h-8 items-center justify-center rounded-lg bg-accent px-3 text-sm font-medium text-white hover:bg-accent/90"
                  >
                    Browse live offers
                  </Link>
                  <Link
                    href="/settings"
                    className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-surface px-3 text-sm font-medium text-text hover:bg-border/50"
                  >
                    Import more jobs
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted">Upwork link unavailable for this offer.</p>
            )}
          </div>
          <p className="mt-4 text-sm text-text whitespace-pre-wrap">{offer.description}</p>
        </Card>

        <div className="space-y-4">
          {analysis ? (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <CardTitle>AI Analysis</CardTitle>
                <span className="font-mono text-3xl font-bold text-accent">
                  {analysis.combinedScore.toFixed(0)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant={decisionVariant(analysis.decision)}>
                  {decisionLabel(analysis.decision)}
                </Badge>
                {badges.map((b) => (
                  <Badge key={b} variant="info">{badgeLabel(b)}</Badge>
                ))}
              </div>
              <p className="text-sm text-text mb-4">{analysis.shortReason}</p>
              {[
                { key: "strengths" as const, label: "Strengths", items: analysis.strengths },
                { key: "redFlags" as const, label: "Red Flags", items: analysis.redFlags },
                { key: "missingEvidence" as const, label: "Missing Evidence", items: analysis.missingEvidence },
              ].map(({ key, label, items }) => (
                <div key={key} className="border-t border-border pt-3 mt-3">
                  <button
                    className="flex w-full items-center justify-between text-sm font-medium text-text"
                    onClick={() => setExpanded({ ...expanded, [key]: !expanded[key] })}
                  >
                    {label} ({items.length})
                    {expanded[key] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {expanded[key] && items.length > 0 && (
                    <ul className="mt-2 list-disc pl-4 text-sm text-muted space-y-1">
                      {items.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  )}
                </div>
              ))}
              <div className="mt-4 rounded-lg bg-accent/5 border border-accent/20 p-3">
                <p className="text-xs font-medium text-accent mb-1">Proposal Angle</p>
                <p className="text-sm text-text">{analysis.proposalAngle}</p>
              </div>
            </Card>
          ) : (
            <Card>
              <CardTitle className="mb-2">No Analysis</CardTitle>
              <p className="text-sm text-muted mb-4">Re-analyze to get Claude match scores.</p>
              <Button loading={analyzing} onClick={async () => {
                setAnalyzing(true);
                await analyzeOffer(offer.id);
                setAnalyzing(false);
                router.refresh();
              }}>Analyze</Button>
            </Card>
          )}

          <Card>
            <div className="flex items-center justify-between mb-3">
              <CardTitle>Proposal Draft</CardTitle>
              <Button size="sm" variant="secondary" onClick={async () => {
                const text = proposal ?? await getProposalDraft(offer.id);
                setProposal(text);
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}>
                <Copy className="h-4 w-4" />
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
            {analysis ? (
              <pre className="whitespace-pre-wrap rounded-lg bg-bg p-4 text-sm text-text max-h-80 overflow-y-auto">
                {proposal ?? "Click Copy to generate draft."}
              </pre>
            ) : (
              <p className="text-sm text-muted">Analyze first to generate a draft.</p>
            )}
            <p className="mt-3 text-xs font-medium text-warning">
              Manual review required before applying.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
