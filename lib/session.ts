import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export class AuthError extends Error {
  constructor(message = "You must be logged in to perform this action.") {
    super(message);
    this.name = "AuthError";
  }
}

export async function getSession() {
  return auth();
}

export async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new AuthError();
  }
  return userId;
}

export async function getPostAuthRedirect(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return "/login";

  const profile = await db.freelancerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  return profile ? "/dashboard" : "/profile";
}

export async function userHasProfile(userId: string): Promise<boolean> {
  const profile = await db.freelancerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  return !!profile;
}
