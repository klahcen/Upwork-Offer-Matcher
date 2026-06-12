import { ProfilePageClient } from "@/components/profile/ProfilePageClient";
import { deletePortfolioItem, getProfile } from "@/lib/actions/profile";

export const dynamic = "force-dynamic";

async function deleteItem(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  if (id) await deletePortfolioItem(id);
}

export default async function ProfilePage() {
  const profile = await getProfile();
  return <ProfilePageClient profile={profile} deletePortfolioAction={deleteItem} />;
}
