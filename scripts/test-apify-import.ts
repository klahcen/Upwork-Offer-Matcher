import "dotenv/config";
import { runApifyImport } from "../lib/apify";

async function main() {
  const items = await runApifyImport({
    keywords: "next.js typescript claude",
    maxOffers: 5,
    recencyDays: 14,
  });

  console.log("COUNT", items.length);
  for (const o of items.slice(0, 3)) {
    console.log("---");
    console.log("title:", o.title.slice(0, 70));
    console.log("externalId:", o.externalId);
    console.log("url:", o.url);
  }
}

main().catch((err) => {
  console.error("FAIL", err instanceof Error ? err.message : err);
  process.exit(1);
});
