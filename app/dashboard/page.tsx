import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getDashboardStats, getRankedOffers } from "@/lib/actions/offers";
import { requireUserId } from "@/lib/session";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const userId = await requireUserId();
  const profile = await db.freelancerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    redirect("/profile");
  }

  const [stats, offers] = await Promise.all([getDashboardStats(), getRankedOffers(10)]);
  return <DashboardClient stats={stats} offers={offers} />;
}
