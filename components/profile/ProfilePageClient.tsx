"use client";

import { CvUploadCard } from "@/components/profile/CvUploadCard";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { PortfolioItemForm } from "@/components/profile/PortfolioItemForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  emptyProfileFormState,
  mapCvToFormState,
  profileDataToFormState,
  type CvExtractedProfile,
} from "@/lib/schemas/profile-import";
import type { FreelancerProfileData } from "@/types";
import { FileUp, Trash2 } from "lucide-react";
import { useState } from "react";

interface ProfilePageClientProps {
  profile: FreelancerProfileData | null;
  deletePortfolioAction: (formData: FormData) => Promise<void>;
}

export function ProfilePageClient({
  profile,
  deletePortfolioAction,
}: ProfilePageClientProps) {
  const [form, setForm] = useState(() =>
    profile ? profileDataToFormState(profile) : emptyProfileFormState()
  );
  const [pendingFromCv, setPendingFromCv] = useState(false);
  const isOnboarding = !profile;

  function handleApplyCv(data: CvExtractedProfile) {
    setForm((current) => mapCvToFormState(data, current));
    setPendingFromCv(true);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text">Freelancer Profile</h1>
        <p className="text-sm text-muted mt-1">
          The fastest way to create your profile is to upload your CV — we&apos;ll extract your
          skills, experience, and preferences automatically.
        </p>
        {profile?.generatedFromCv && (
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge variant="success">Generated from CV</Badge>
            {profile.lastCvImportAt && (
              <span className="text-xs text-muted">
                Last imported from CV:{" "}
                {new Date(profile.lastCvImportAt).toLocaleString()}
              </span>
            )}
          </div>
        )}
      </div>

      {isOnboarding && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-5 space-y-2">
          <div className="flex items-center gap-2 text-accent">
            <FileUp className="h-5 w-5" />
            <h2 className="font-semibold text-text">Get started with CV import</h2>
          </div>
          <p className="text-sm text-muted">
            Upload your CV to generate your freelancer profile automatically. You can review and
            edit every field before saving.
          </p>
        </div>
      )}

      <CvUploadCard onApply={handleApplyCv} isHero={isOnboarding} />

      <ProfileEditor
        form={form}
        onFormChange={setForm}
        fromCv={pendingFromCv}
        onSaveComplete={() => setPendingFromCv(false)}
        isFirstSave={isOnboarding}
      />

      {profile && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-text">Portfolio Items</h2>
          {profile.portfolioItems?.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-border bg-surface p-4 flex justify-between"
            >
              <div>
                <h3 className="font-medium text-text">{item.title}</h3>
                <p className="text-sm text-muted">{item.description}</p>
              </div>
              <form action={deletePortfolioAction}>
                <input type="hidden" name="id" value={item.id} />
                <Button type="submit" variant="ghost" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </form>
            </div>
          ))}
          <PortfolioItemForm />
        </section>
      )}
    </div>
  );
}
