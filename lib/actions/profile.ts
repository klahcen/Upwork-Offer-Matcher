"use server";

import { extractProfileFromCv } from "@/lib/anthropic";
import { db } from "@/lib/db";
import { parseCvFile } from "@/lib/parse-cv";
import { requireUserId } from "@/lib/session";
import { toProfileData } from "@/lib/serializers";
import type { CvExtractedProfile } from "@/lib/schemas/profile-import";
import { profileFormSchema, portfolioItemSchema } from "@/lib/validations";
import type { FreelancerProfileData } from "@/types";
import { revalidatePath } from "next/cache";

export async function getProfile(): Promise<FreelancerProfileData | null> {
  const userId = await requireUserId();
  const profile = await db.freelancerProfile.findFirst({
    where: { userId },
    include: { portfolioItems: true },
  });
  return profile ? toProfileData(profile) : null;
}

export async function saveProfile(
  data: unknown,
  options?: { fromCv?: boolean }
): Promise<{ success: boolean; error?: string }> {
  const userId = await requireUserId();
  const parsed = profileFormSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const v = parsed.data;
  const cvMeta = options?.fromCv
    ? { generatedFromCv: true, lastCvImportAt: new Date() }
    : {};

  await db.freelancerProfile.upsert({
    where: { userId },
    update: {
      title: v.title,
      bio: v.bio,
      mainSkills: v.mainSkills,
      secondarySkills: v.secondarySkills,
      hourlyRate: v.hourlyRate,
      preferredBudgetMin: v.preferredBudgetMin ?? null,
      preferredBudgetMax: v.preferredBudgetMax ?? null,
      preferredJobTypes: v.preferredJobTypes,
      preferredCategories: v.preferredCategories,
      preferredIndustries: v.preferredIndustries,
      targetKeywords: v.targetKeywords,
      avoidKeywords: v.avoidKeywords,
      includeCountries: v.includeCountries,
      excludeCountries: v.excludeCountries,
      minClientSpend: v.minClientSpend ?? null,
      minClientRating: v.minClientRating ?? null,
      portfolioHighlights: v.portfolioHighlights,
      idealJobDescription: v.idealJobDescription ?? null,
      ...cvMeta,
    },
    create: {
      userId,
      title: v.title,
      bio: v.bio,
      mainSkills: v.mainSkills,
      secondarySkills: v.secondarySkills,
      hourlyRate: v.hourlyRate,
      preferredBudgetMin: v.preferredBudgetMin ?? null,
      preferredBudgetMax: v.preferredBudgetMax ?? null,
      preferredJobTypes: v.preferredJobTypes,
      preferredCategories: v.preferredCategories,
      preferredIndustries: v.preferredIndustries,
      targetKeywords: v.targetKeywords,
      avoidKeywords: v.avoidKeywords,
      includeCountries: v.includeCountries,
      excludeCountries: v.excludeCountries,
      minClientSpend: v.minClientSpend ?? null,
      minClientRating: v.minClientRating ?? null,
      portfolioHighlights: v.portfolioHighlights,
      idealJobDescription: v.idealJobDescription ?? null,
      generatedFromCv: options?.fromCv ?? false,
      lastCvImportAt: options?.fromCv ? new Date() : null,
    },
  });

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function addPortfolioItem(
  data: unknown
): Promise<{ success: boolean; error?: string }> {
  const userId = await requireUserId();
  const parsed = portfolioItemSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const profile = await db.freelancerProfile.findFirst({
    where: { userId },
  });
  if (!profile) return { success: false, error: "Save your profile before adding portfolio items." };

  await db.portfolioItem.create({
    data: {
      profileId: profile.id,
      title: parsed.data.title,
      description: parsed.data.description,
      url: parsed.data.url || null,
      skills: parsed.data.skills,
    },
  });

  revalidatePath("/profile");
  return { success: true };
}

export async function deletePortfolioItem(id: string): Promise<{ success: boolean }> {
  const userId = await requireUserId();
  const item = await db.portfolioItem.findFirst({
    where: { id, profile: { userId } },
  });
  if (!item) return { success: false };

  await db.portfolioItem.delete({ where: { id } });
  revalidatePath("/profile");
  return { success: true };
}

export async function analyzeCvFromUpload(formData: FormData): Promise<{
  success: boolean;
  data?: CvExtractedProfile;
  warning?: string;
  error?: string;
}> {
  try {
    await requireUserId();

    const file = formData.get("cv");
    if (!file || !(file instanceof File)) {
      return { success: false, error: "No file uploaded." };
    }

    const { text, warning } = await parseCvFile(file);
    const data = await extractProfileFromCv(text);

    return { success: true, data, warning };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "CV analysis failed.",
    };
  }
}
