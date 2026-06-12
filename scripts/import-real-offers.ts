import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import { batchAnalyzeAndRankOffers } from "../lib/actions/analysis";
import { runApifyImport } from "../lib/apify";
import { toOfferData, toProfileData } from "../lib/serializers";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const keywords = process.argv[2] ?? "next.js typescript claude";
  const maxOffers = Number(process.argv[3] ?? 10);
  const email = process.argv[4]?.toLowerCase();

  const user = email
    ? await prisma.user.findUnique({
        where: { email },
        include: { profile: { include: { portfolioItems: true } } },
      })
    : await prisma.user.findFirst({
        include: { profile: { include: { portfolioItems: true } } },
      });

  if (!user?.profile) {
    throw new Error("No freelancer profile found. Run db:seed or create a profile first.");
  }

  const profile = toProfileData(user.profile);
  const userId = user.id;

  const normalized = await runApifyImport({
    keywords,
    maxOffers,
    recencyDays: 14,
  });

  let imported = 0;
  let skipped = 0;
  const newEntries: Array<{ id: string; data: ReturnType<typeof toOfferData> }> = [];

  for (const item of normalized) {
    const existing = await prisma.offer.findFirst({
      where: {
        userId,
        OR: [{ externalId: item.externalId }, ...(item.url ? [{ url: item.url }] : [])],
      },
    });
    if (existing) {
      skipped++;
      continue;
    }

    const created = await prisma.offer.create({ data: { ...item, userId } });
    imported++;
    newEntries.push({ id: created.id, data: toOfferData(created) });
    console.log(`+ ${created.title.slice(0, 60)}`);
    console.log(`  ${created.url}`);
  }

  if (newEntries.length > 0) {
    await batchAnalyzeAndRankOffers(newEntries, profile);
  }

  console.log(`\nDone: imported ${imported}, skipped ${skipped}, total fetched ${normalized.length}`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
