import type {
  FreelancerProfile,
  Offer,
  OfferAnalysis,
  PortfolioItem,
} from "@prisma/client";
import type {
  FreelancerProfileData,
  OfferAnalysisData,
  OfferData,
  PortfolioItemData,
} from "@/types";
import { parseStringArray } from "@/lib/utils";

export function toPortfolioItemData(item: PortfolioItem): PortfolioItemData {
  return { ...item, skills: parseStringArray(item.skills) };
}

export function toProfileData(
  profile: FreelancerProfile & { portfolioItems?: PortfolioItem[] }
): FreelancerProfileData {
  return {
    ...profile,
    mainSkills: parseStringArray(profile.mainSkills),
    secondarySkills: parseStringArray(profile.secondarySkills),
    preferredJobTypes: parseStringArray(profile.preferredJobTypes),
    preferredCategories: parseStringArray(profile.preferredCategories),
    preferredIndustries: parseStringArray(profile.preferredIndustries),
    targetKeywords: parseStringArray(profile.targetKeywords),
    avoidKeywords: parseStringArray(profile.avoidKeywords),
    includeCountries: parseStringArray(profile.includeCountries),
    excludeCountries: parseStringArray(profile.excludeCountries),
    portfolioHighlights: parseStringArray(profile.portfolioHighlights),
    portfolioItems: profile.portfolioItems?.map(toPortfolioItemData),
  };
}

export function toOfferData(offer: Offer): OfferData {
  return { ...offer, skills: parseStringArray(offer.skills) };
}

export function toOfferAnalysisData(analysis: OfferAnalysis): OfferAnalysisData {
  return {
    ...analysis,
    strengths: parseStringArray(analysis.strengths),
    redFlags: parseStringArray(analysis.redFlags),
    missingEvidence: parseStringArray(analysis.missingEvidence),
  };
}
