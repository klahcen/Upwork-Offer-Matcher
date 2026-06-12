import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

async function main() {
  const offers = await prisma.offer.findMany({
    select: { id: true, title: true, source: true, url: true },
    orderBy: { createdAt: "desc" },
    take: 12,
  });
  for (const o of offers) {
    console.log(`${o.source} | ${o.url ?? "NO URL"} | ${o.title.slice(0, 50)}`);
  }
}

main().finally(() => prisma.$disconnect());
