"use client";

import { analyzeCvFromUpload } from "@/lib/actions/profile";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import type { CvExtractedProfile } from "@/lib/schemas/profile-import";
import { cn } from "@/lib/utils";
import { FileText, Sparkles, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { CvAnalysisPreview } from "./CvAnalysisPreview";

type Step = "idle" | "parsed" | "analyzed" | "applied";

interface CvUploadCardProps {
  onApply: (data: CvExtractedProfile) => void;
  isHero?: boolean;
}

export function CvUploadCard({ onApply, isHero = false }: CvUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<CvExtractedProfile | null>(null);
  const [step, setStep] = useState<Step>("idle");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setError(null);
    setWarning(null);
    setExtracted(null);
    setStep(selected ? "parsed" : "idle");
  }

  async function handleAnalyze() {
    if (!file) {
      setError("Select a CV file first.");
      return;
    }

    setLoading(true);
    setError(null);
    setWarning(null);
    setExtracted(null);
    setStep("parsed");

    const formData = new FormData();
    formData.append("cv", file);

    const result = await analyzeCvFromUpload(formData);
    setLoading(false);

    if (!result.success || !result.data) {
      setError(result.error ?? "Analysis failed.");
      setStep("parsed");
      return;
    }

    setExtracted(result.data);
    setWarning(result.warning ?? null);
    setStep("analyzed");
  }

  function handleApply() {
    if (!extracted) return;
    onApply(extracted);
    setStep("applied");
  }

  return (
    <div className="space-y-4">
      <Card
        className={cn(
          isHero && "border-accent/40 bg-gradient-to-br from-accent/10 via-surface to-surface shadow-lg"
        )}
      >
        <CardHeader>
          <div className="flex items-center gap-2">
            {isHero && <Sparkles className="h-5 w-5 text-accent" />}
            <CardTitle>{isHero ? "Import your CV" : "Import from CV"}</CardTitle>
          </div>
          <CardDescription>
            {isHero
              ? "Upload your CV (PDF, DOCX, or TXT) and we'll build your freelancer profile with AI."
              : "Upload your CV and we'll extract your freelancer profile automatically."}
          </CardDescription>
        </CardHeader>

        <div className="px-5 pb-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {step !== "idle" && <Badge variant="info">Parsed</Badge>}
            {(step === "analyzed" || step === "applied") && (
              <Badge variant="success">AI analyzed</Badge>
            )}
            {step === "applied" && <Badge variant="success">Applied to form</Badge>}
          </div>

          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center cursor-pointer transition-colors",
              isHero
                ? "border-accent/50 bg-bg/80 py-12 hover:border-accent hover:bg-accent/5"
                : "border-border bg-bg hover:border-accent/50"
            )}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            role="button"
            tabIndex={0}
          >
            <Upload className={cn("text-muted mb-3", isHero ? "h-10 w-10 text-accent" : "h-8 w-8")} />
            <p className="text-sm font-medium text-text">
              {file ? file.name : "Click to upload PDF, DOCX, or TXT"}
            </p>
            <p className="text-xs text-muted mt-1">Max 5 MB</p>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {file && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <FileText className="h-4 w-4" />
              <span>{(file.size / 1024).toFixed(0)} KB</span>
            </div>
          )}

          <Button onClick={handleAnalyze} loading={loading} disabled={!file} size={isHero ? "lg" : "md"}>
            {isHero ? "Analyze CV & Fill Profile" : "Analyze CV"}
          </Button>

          {error && (
            <p className="text-sm text-danger rounded-lg border border-danger/30 bg-danger/10 px-3 py-2">
              {error}
            </p>
          )}
        </div>
      </Card>

      {extracted && (
        <CvAnalysisPreview
          data={extracted}
          warning={warning ?? undefined}
          applied={step === "applied"}
          onApply={handleApply}
        />
      )}
    </div>
  );
}
