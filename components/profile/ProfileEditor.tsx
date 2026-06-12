"use client";

import { saveProfile } from "@/lib/actions/profile";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TagInput } from "@/components/ui/TagInput";
import { Textarea } from "@/components/ui/Textarea";
import type { ProfileFormState } from "@/lib/schemas/profile-import";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ProfileEditorProps {
  form: ProfileFormState;
  onFormChange: (form: ProfileFormState) => void;
  fromCv?: boolean;
  onSaveComplete?: () => void;
  isFirstSave?: boolean;
}

export function ProfileEditor({
  form,
  onFormChange,
  fromCv = false,
  onSaveComplete,
  isFirstSave = false,
}: ProfileEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof ProfileFormState>(key: K, value: ProfileFormState[K]) {
    onFormChange({ ...form, [key]: value });
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    const result = await saveProfile(form, { fromCv });
    setSaving(false);
    if (!result.success) {
      setError(result.error ?? "Save failed");
      return;
    }
    setMessage("Profile saved");
    onSaveComplete?.();
    router.refresh();
    if (isFirstSave) {
      router.push("/dashboard");
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Basic Info</h2>
        <Input label="Professional Title" value={form.title} onChange={(e) => update("title", e.target.value)} />
        <Textarea label="Short Bio" value={form.bio} onChange={(e) => update("bio", e.target.value)} rows={4} />
        <TagInput label="Main Skills" value={form.mainSkills} onChange={(v) => update("mainSkills", v)} />
        <TagInput label="Secondary Skills" value={form.secondarySkills} onChange={(v) => update("secondarySkills", v)} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Rates & Budget</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Hourly Rate ($)"
            type="number"
            value={form.hourlyRate || ""}
            onChange={(e) => update("hourlyRate", e.target.value ? Number(e.target.value) : 0)}
          />
          <Input
            label="Budget Min ($)"
            type="number"
            value={form.preferredBudgetMin ?? ""}
            onChange={(e) => update("preferredBudgetMin", e.target.value ? Number(e.target.value) : null)}
          />
          <Input
            label="Budget Max ($)"
            type="number"
            value={form.preferredBudgetMax ?? ""}
            onChange={(e) => update("preferredBudgetMax", e.target.value ? Number(e.target.value) : null)}
          />
        </div>
        <TagInput label="Preferred Job Types" value={form.preferredJobTypes} onChange={(v) => update("preferredJobTypes", v)} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Targeting</h2>
        <TagInput label="Preferred Categories" value={form.preferredCategories} onChange={(v) => update("preferredCategories", v)} />
        <TagInput label="Preferred Industries" value={form.preferredIndustries} onChange={(v) => update("preferredIndustries", v)} />
        <TagInput label="Keywords to Target" value={form.targetKeywords} onChange={(v) => update("targetKeywords", v)} />
        <TagInput label="Keywords to Avoid" value={form.avoidKeywords} onChange={(v) => update("avoidKeywords", v)} />
        <TagInput label="Include Countries" value={form.includeCountries} onChange={(v) => update("includeCountries", v)} />
        <TagInput label="Exclude Countries" value={form.excludeCountries} onChange={(v) => update("excludeCountries", v)} />
        <TagInput label="Portfolio Highlights" value={form.portfolioHighlights} onChange={(v) => update("portfolioHighlights", v)} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Client Filters</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Min Client Spend ($)"
            type="number"
            value={form.minClientSpend ?? ""}
            onChange={(e) => update("minClientSpend", e.target.value ? Number(e.target.value) : null)}
          />
          <Input
            label="Min Client Rating"
            type="number"
            min={0}
            max={5}
            step={0.1}
            value={form.minClientRating ?? ""}
            onChange={(e) => update("minClientRating", e.target.value ? Number(e.target.value) : null)}
          />
        </div>
        <Textarea
          label="Ideal Job Description"
          value={form.idealJobDescription}
          onChange={(e) => update("idealJobDescription", e.target.value)}
          rows={4}
        />
      </section>

      <div className="flex items-center gap-4">
        <Button onClick={handleSave} loading={saving}>Save Profile</Button>
        {message && <span className="text-sm text-success">{message}</span>}
        {error && <span className="text-sm text-danger">{error}</span>}
      </div>
    </div>
  );
}
