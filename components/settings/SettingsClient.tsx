"use client";

import { reanalyzeAllOffers } from "@/lib/actions/analysis";
import { getImportRuns, importOffers, testAnthropicConnection } from "@/lib/actions/import";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { ImportRun } from "@prisma/client";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type AnthropicHealth = {
  configured: boolean;
  ok: boolean;
  message: string;
};

type ImportPhase = "idle" | "scraping" | "analyzing";

export function SettingsClient({
  hasApifyToken,
  hasAnthropicKey,
  anthropicHealth,
  initialRuns,
}: {
  hasApifyToken: boolean;
  hasAnthropicKey: boolean;
  anthropicHealth: AnthropicHealth;
  initialRuns: ImportRun[];
}) {
  const router = useRouter();
  const [runs, setRuns] = useState(initialRuns);
  const [keywords, setKeywords] = useState("next.js typescript full stack");
  const [maxOffers, setMaxOffers] = useState(15);
  const [recencyDays, setRecencyDays] = useState(14);
  const [importing, setImporting] = useState(false);
  const [importPhase, setImportPhase] = useState<ImportPhase>("idle");
  const [reanalyzing, setReanalyzing] = useState(false);
  const [testingAnthropic, setTestingAnthropic] = useState(false);
  const [anthropicStatus, setAnthropicStatus] = useState(anthropicHealth);
  const [result, setResult] = useState<string | null>(null);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void getImportRuns().then(setRuns);
  }, []);

  useEffect(() => {
    if (!importing) return;

    const poll = setInterval(() => {
      void getImportRuns().then(setRuns);
    }, 3000);

    return () => clearInterval(poll);
  }, [importing]);

  useEffect(() => {
    return () => {
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    };
  }, []);

  async function handleImport() {
    setImporting(true);
    setImportPhase("scraping");
    setResult(null);

    phaseTimerRef.current = setTimeout(() => {
      setImportPhase("analyzing");
    }, 45_000);

    const res = await importOffers({ keywords, maxOffers, recencyDays });

    if (phaseTimerRef.current) {
      clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }

    setImporting(false);
    setImportPhase("idle");

    if (res.success) {
      setResult(
        `Done — imported ${res.imported}, skipped ${res.skipped}, analyzed ${res.analyzed}, relevant ${res.relevant}`
      );
      setRuns(await getImportRuns());
      router.refresh();
    } else {
      setResult(res.error ?? "Import failed");
      setRuns(await getImportRuns());
    }
  }

  async function handleTestAnthropic() {
    setTestingAnthropic(true);
    const status = await testAnthropicConnection();
    setAnthropicStatus(status);
    setTestingAnthropic(false);
  }

  async function handleReanalyze() {
    setReanalyzing(true);
    setResult(null);
    const res = await reanalyzeAllOffers();
    setReanalyzing(false);
    setResult(res.success ? `Re-analyzed ${res.analyzed} offers` : res.error ?? "Failed");
    router.refresh();
  }

  const runningImport = runs.find((r) => r.status === "running");
  const estimatedMinutes = Math.max(1, Math.ceil(maxOffers / 10) + 1);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-text">Settings</h1>
        <p className="text-sm text-muted">Import offers via Apify and manage API status.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>API Status</CardTitle>
          <CardDescription>Server-side only — never exposed to the browser.</CardDescription>
        </CardHeader>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Badge variant={hasApifyToken ? "success" : "danger"}>
              Apify: {hasApifyToken ? "Configured" : "Missing APIFY_TOKEN"}
            </Badge>
            <Badge variant={hasAnthropicKey ? "success" : "danger"}>
              Anthropic key: {hasAnthropicKey ? "Present in .env" : "Missing ANTHROPIC_API_KEY"}
            </Badge>
            {hasAnthropicKey && (
              <Badge variant={anthropicStatus.ok ? "success" : "danger"}>
                Anthropic API: {anthropicStatus.ok ? "Working" : "Not usable"}
              </Badge>
            )}
          </div>
          {hasAnthropicKey && (
            <div className="space-y-2">
              <p
                className={`text-sm ${
                  anthropicStatus.ok ? "text-success" : "text-danger"
                }`}
              >
                {anthropicStatus.message}
              </p>
              <Button
                variant="secondary"
                size="sm"
                loading={testingAnthropic}
                onClick={handleTestAnthropic}
              >
                Test Anthropic connection
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Import Offers</CardTitle>
          <CardDescription>
            Runs the Apify Upwork scraper, imports offers, and auto-ranks against your profile.
          </CardDescription>
        </CardHeader>
        <div className="space-y-4">
          <Input label="Keywords" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="e.g. next.js typescript ai" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Max Offers" type="number" min={1} max={50} value={maxOffers} onChange={(e) => setMaxOffers(Number(e.target.value))} />
            <Input label="Recency (days)" type="number" min={1} max={90} value={recencyDays} onChange={(e) => setRecencyDays(Number(e.target.value))} />
          </div>
          <p className="text-xs text-muted">
            Tip: start with 10–15 offers (~{estimatedMinutes} min). Apify scraping takes 1–3 minutes,
            then Claude analyzes each new offer.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button loading={importing} onClick={handleImport} disabled={!hasApifyToken || !hasAnthropicKey}>
              <RefreshCw className="h-4 w-4" />
              Import &amp; Rank
            </Button>
            <Button variant="secondary" loading={reanalyzing} onClick={handleReanalyze}>
              Re-analyze All
            </Button>
          </div>
          {importing && (
            <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm space-y-1">
              <p className="font-medium text-text">
                {importPhase === "scraping"
                  ? "Step 1/2: Scraping Upwork via Apify…"
                  : "Step 2/2: Ranking offers with Claude…"}
              </p>
              <p className="text-muted">
                This usually takes {estimatedMinutes}–{estimatedMinutes + 2} minutes. Please keep this tab open.
              </p>
            </div>
          )}
          {result && <p className="text-sm text-muted">{result}</p>}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Import History</CardTitle>
        </CardHeader>
        {runs.length === 0 && !runningImport ? (
          <p className="text-sm text-muted">No imports yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="py-2 pr-4">Keywords</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Imported</th>
                  <th className="py-2 pr-4">Relevant</th>
                  <th className="py-2">Started</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} className="border-b border-border/50">
                    <td className="py-2 pr-4 max-w-[200px] truncate">{run.keywords}</td>
                    <td className="py-2 pr-4">
                      <Badge variant={run.status === "success" ? "success" : run.status === "failed" ? "danger" : "warning"}>
                        {run.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 font-mono">{run.offersImported}</td>
                    <td className="py-2 pr-4 font-mono">{run.offersRelevant}</td>
                    <td className="py-2 text-muted">{new Date(run.startedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
