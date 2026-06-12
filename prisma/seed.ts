import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import "dotenv/config";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const SAMPLE_OFFERS = [
  { externalId: "seed-001", title: "Senior Full-Stack Developer — Next.js + AI Integration", description: "Build a SaaS dashboard with Next.js 14, TypeScript, and Claude API integration. 5+ years React/Node required.", budgetType: "fixed" as const, budgetMin: 8000, budgetMax: 15000, skills: ["Next.js", "TypeScript", "React", "Claude API"], clientCountry: "United States", clientSpend: 125000, clientRating: 4.9, paymentVerified: true, postedDaysAgo: 1, proposalsCount: 12, category: "Web Development", experienceLevel: "Expert" },
  { externalId: "seed-002", title: "Machine Learning Engineer — Fine-tuning LLMs", description: "Fine-tune open-source LLMs for legal tech. PyTorch, Hugging Face, NLP pipelines.", budgetType: "hourly" as const, hourlyMin: 60, hourlyMax: 95, skills: ["Python", "PyTorch", "Machine Learning"], clientCountry: "Canada", clientSpend: 45000, clientRating: 4.7, paymentVerified: true, postedDaysAgo: 2, proposalsCount: 28, category: "AI/ML", experienceLevel: "Expert" },
  { externalId: "seed-003", title: "WordPress Blog Writer — Health & Wellness", description: "8 SEO blog posts per month. Native English, Yoast SEO.", budgetType: "hourly" as const, hourlyMin: 15, hourlyMax: 25, skills: ["Content Writing", "SEO", "WordPress"], clientCountry: "United Kingdom", clientSpend: 3200, clientRating: 4.2, paymentVerified: false, postedDaysAgo: 3, proposalsCount: 45, category: "Writing", experienceLevel: "Intermediate" },
  { externalId: "seed-004", title: "React Native Mobile App — Fitness Tracker", description: "Cross-platform fitness app with React Native, Expo, Firebase.", budgetType: "fixed" as const, budgetMin: 5000, budgetMax: 9000, skills: ["React Native", "Expo", "Firebase"], clientCountry: "Australia", clientSpend: 28000, clientRating: 4.6, paymentVerified: true, postedDaysAgo: 1, proposalsCount: 19, category: "Mobile Development", experienceLevel: "Intermediate" },
  { externalId: "seed-005", title: "Data Analyst — Python ETL + Tableau", description: "Build ETL pipelines and executive dashboards.", budgetType: "hourly" as const, hourlyMin: 35, hourlyMax: 55, skills: ["Python", "SQL", "Tableau"], clientCountry: "United States", clientSpend: 67000, clientRating: 4.8, paymentVerified: true, postedDaysAgo: 4, proposalsCount: 15, category: "Data Analysis", experienceLevel: "Intermediate" },
  { externalId: "seed-006", title: "UI/UX Designer — SaaS Product Redesign", description: "Redesign B2B SaaS in Figma. Wireframes and component library.", budgetType: "fixed" as const, budgetMin: 3000, budgetMax: 6000, skills: ["Figma", "UI Design", "UX Design"], clientCountry: "Germany", clientSpend: 15000, clientRating: 4.5, paymentVerified: true, postedDaysAgo: 5, proposalsCount: 32, category: "Design", experienceLevel: "Expert" },
  { externalId: "seed-007", title: "Full-Stack Developer — E-commerce Migration to Next.js", description: "Migrate legacy PHP to Next.js + Shopify headless with Stripe.", budgetType: "fixed" as const, budgetMin: 12000, budgetMax: 20000, skills: ["Next.js", "Shopify", "Stripe", "TypeScript"], clientCountry: "United States", clientSpend: 89000, clientRating: 4.9, paymentVerified: true, postedDaysAgo: 0.5, proposalsCount: 8, category: "Web Development", experienceLevel: "Expert" },
  { externalId: "seed-008", title: "Cheap Website — Wix ASAP", description: "Copy old website into Wix. Lowest bid wins.", budgetType: "fixed" as const, budgetMin: 100, budgetMax: 250, skills: ["Wix", "Squarespace"], clientCountry: "India", clientSpend: 800, clientRating: 3.8, paymentVerified: false, postedDaysAgo: 6, proposalsCount: 78, category: "Web Development", experienceLevel: "Entry" },
  { externalId: "seed-009", title: "AI Chatbot Developer — Claude API + LangChain", description: "Customer support chatbot with Claude API, Zendesk integration.", budgetType: "hourly" as const, hourlyMin: 45, hourlyMax: 75, skills: ["Claude API", "LangChain", "Python", "Next.js"], clientCountry: "United States", clientSpend: 52000, clientRating: 4.7, paymentVerified: true, postedDaysAgo: 2, proposalsCount: 21, category: "AI Integration", experienceLevel: "Expert" },
  { externalId: "seed-010", title: "Technical Copywriter — Developer Tools SaaS", description: "Landing pages and docs for developer tools product.", budgetType: "hourly" as const, hourlyMin: 40, hourlyMax: 60, skills: ["Copywriting", "Technical Writing"], clientCountry: "United States", clientSpend: 22000, clientRating: 4.6, paymentVerified: true, postedDaysAgo: 7, proposalsCount: 11, category: "Writing", experienceLevel: "Intermediate" },
  { externalId: "seed-011", title: "Backend API Developer — Node.js Microservices", description: "RESTful microservices in Node.js with Docker and AWS.", budgetType: "fixed" as const, budgetMin: 6000, budgetMax: 10000, skills: ["Node.js", "Docker", "AWS", "TypeScript"], clientCountry: "Netherlands", clientSpend: 41000, clientRating: 4.8, paymentVerified: true, postedDaysAgo: 3, proposalsCount: 14, category: "Web Development", experienceLevel: "Expert" },
  { externalId: "seed-012", title: "Logo Design — Minimalist Brand Identity", description: "Logo and brand guide for fintech startup.", budgetType: "fixed" as const, budgetMin: 500, budgetMax: 1200, skills: ["Logo Design", "Graphic Design"], clientCountry: "Singapore", clientSpend: 9500, clientRating: 4.4, paymentVerified: true, postedDaysAgo: 8, proposalsCount: 52, category: "Design", experienceLevel: "Intermediate" },
  { externalId: "seed-013", title: "Senior Engineer — Real-time Data Pipeline", description: "Kafka, Python, Snowflake pipeline. 6-month engagement.", budgetType: "hourly" as const, hourlyMin: 70, hourlyMax: 100, skills: ["Python", "Kafka", "AWS", "Data Engineering"], clientCountry: "United States", clientSpend: 210000, clientRating: 5.0, paymentVerified: true, postedDaysAgo: 1, proposalsCount: 6, category: "Data Engineering", experienceLevel: "Expert" },
  { externalId: "seed-014", title: "VA Needed — Data Entry Excel", description: "Simple data entry. $5/hour maximum.", budgetType: "hourly" as const, hourlyMin: 5, hourlyMax: 8, skills: ["Data Entry", "Excel"], clientCountry: "Philippines", clientSpend: 1200, clientRating: 3.5, paymentVerified: false, postedDaysAgo: 10, proposalsCount: 120, category: "Admin", experienceLevel: "Entry" },
  { externalId: "seed-015", title: "Next.js Dashboard — Analytics + Claude Summaries", description: "Internal analytics dashboard with Next.js, Prisma, Claude summaries.", budgetType: "fixed" as const, budgetMin: 4000, budgetMax: 7500, skills: ["Next.js", "Prisma", "Claude API", "Tailwind CSS"], clientCountry: "United States", clientSpend: 38000, clientRating: 4.7, paymentVerified: true, postedDaysAgo: 2, proposalsCount: 16, category: "Web Development", experienceLevel: "Intermediate" },
];

const SAMPLE_ANALYSES: Record<string, {
  decision: "apply_now" | "consider" | "skip";
  combinedScore: number;
  shortReason: string;
  isRelevant: boolean;
}> = {
  "seed-001": { decision: "apply_now", combinedScore: 88, shortReason: "Excellent skill overlap with Next.js, TypeScript, and Claude API.", isRelevant: true },
  "seed-007": { decision: "apply_now", combinedScore: 85, shortReason: "Strong full-stack e-commerce fit within preferred budget.", isRelevant: true },
  "seed-009": { decision: "apply_now", combinedScore: 82, shortReason: "Direct match for AI integration expertise with Claude API.", isRelevant: true },
  "seed-015": { decision: "apply_now", combinedScore: 79, shortReason: "Next.js + Prisma + Claude — near-perfect stack alignment.", isRelevant: true },
  "seed-003": { decision: "skip", combinedScore: 22, shortReason: "Content writing role outside your development focus.", isRelevant: false },
  "seed-008": { decision: "skip", combinedScore: 15, shortReason: "Low budget Wix job matches avoid keywords.", isRelevant: false },
  "seed-014": { decision: "skip", combinedScore: 8, shortReason: "Data entry VA role — not relevant to your profile.", isRelevant: false },
  "seed-005": { decision: "consider", combinedScore: 58, shortReason: "Partial Python overlap but data analysis isn't your primary niche.", isRelevant: true },
};

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      name: "Alex Morgan",
      email: "demo@example.com",
      passwordHash,
    },
  });

  await prisma.freelancerProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      title: "Senior Full-Stack Developer | Next.js, TypeScript & AI Integration",
      bio: "Mid-senior full-stack developer with 8+ years building production web apps. Specialize in Next.js, React, Node.js, TypeScript, and AI integrations with Claude API and LangChain.",
      mainSkills: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Prisma", "Claude API"],
      secondarySkills: ["Python", "AWS", "Docker", "Tailwind CSS", "GraphQL"],
      hourlyRate: 85,
      preferredBudgetMin: 2000,
      preferredBudgetMax: 20000,
      preferredJobTypes: ["Fixed Price", "Hourly", "Long-term"],
      preferredCategories: ["Web Development", "Full Stack Development", "AI Integration"],
      preferredIndustries: ["SaaS", "Fintech", "Developer Tools", "E-commerce"],
      targetKeywords: ["full-stack", "next.js", "typescript", "claude", "ai integration", "saas"],
      avoidKeywords: ["wix", "squarespace", "data entry", "virtual assistant", "cheap"],
      includeCountries: ["United States", "Canada", "United Kingdom", "Australia"],
      excludeCountries: [],
      minClientSpend: 5000,
      minClientRating: 4.0,
      portfolioHighlights: [
        "Built Next.js SaaS dashboard with Claude-powered report summaries",
        "Migrated legacy PHP e-commerce to headless Next.js + Shopify",
        "Developed AI support chatbot using Claude API and LangChain",
      ],
      idealJobDescription: "Fixed or hourly projects ($2k–$20k) involving Next.js/React with optional AI integration. Verified clients, 4+ stars.",
      portfolioItems: {
        create: [
          { title: "AI Analytics Dashboard", description: "Next.js 14 + Prisma + Claude API SaaS dashboard.", skills: ["Next.js", "Prisma", "Claude API"] },
          { title: "Headless E-commerce", description: "Next.js + Shopify migration with 94 Lighthouse score.", skills: ["Next.js", "Shopify", "Stripe"] },
        ],
      },
    },
  });

  for (const sample of SAMPLE_OFFERS) {
    const postedAt = new Date(Date.now() - sample.postedDaysAgo * 86_400_000);
    const offer = await prisma.offer.upsert({
      where: { userId_externalId: { userId: user.id, externalId: sample.externalId } },
      update: { source: "seed", url: null },
      create: {
        userId: user.id,
        externalId: sample.externalId,
        source: "seed",
        title: sample.title,
        description: sample.description,
        budgetType: sample.budgetType,
        budgetMin: sample.budgetMin ?? null,
        budgetMax: sample.budgetMax ?? null,
        hourlyMin: sample.hourlyMin ?? null,
        hourlyMax: sample.hourlyMax ?? null,
        skills: sample.skills,
        category: sample.category,
        experienceLevel: sample.experienceLevel,
        clientCountry: sample.clientCountry,
        clientSpend: sample.clientSpend,
        clientRating: sample.clientRating,
        paymentVerified: sample.paymentVerified,
        proposalsCount: sample.proposalsCount,
        postedAt,
        url: null,
      },
    });

    const analysis = SAMPLE_ANALYSES[sample.externalId];
    if (analysis) {
      await prisma.offerAnalysis.upsert({
        where: { offerId: offer.id },
        update: {},
        create: {
          offerId: offer.id,
          decision: analysis.decision,
          overallScore: analysis.combinedScore,
          skillMatchScore: analysis.combinedScore - 5,
          budgetFitScore: analysis.combinedScore - 10,
          nicheFitScore: analysis.combinedScore - 8,
          clientQualityScore: 70,
          strengths: ["Relevant technical stack", "Budget within range"],
          redFlags: analysis.decision === "skip" ? ["Outside target niche"] : [],
          missingEvidence: [],
          proposalAngle: "Lead with your strongest matching project and quantify outcomes.",
          shortReason: analysis.shortReason,
          confidence: 75,
          ruleBasedScore: analysis.combinedScore - 5,
          aiScore: analysis.combinedScore,
          combinedScore: analysis.combinedScore,
          isRelevant: analysis.isRelevant,
        },
      });
    }
  }

  console.log(`Seeded demo user (demo@example.com / password123), profile, and ${SAMPLE_OFFERS.length} offers.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
