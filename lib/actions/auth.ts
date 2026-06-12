"use server";

import { signIn } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPostAuthRedirect } from "@/lib/session";
import bcrypt from "bcrypt";
import { AuthError } from "next-auth";
import { z } from "zod";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function signupAction(data: unknown): Promise<{
  success: boolean;
  redirectTo?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}> {
  const parsed = signupSchema.safeParse(data);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { success: false, fieldErrors };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db.user.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      passwordHash,
    },
  });

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (err) {
    if (err instanceof AuthError && err.type === "CredentialsSignin") {
      return { success: false, error: "Account created but sign-in failed. Try logging in." };
    }
    throw err;
  }

  return { success: true, redirectTo: await getPostAuthRedirect() };
}

export async function loginAction(data: unknown): Promise<{
  success: boolean;
  redirectTo?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}> {
  const parsed = loginSchema.safeParse(data);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { success: false, fieldErrors };
  }

  const email = parsed.data.email.trim().toLowerCase();

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (err) {
    if (err instanceof AuthError && err.type === "CredentialsSignin") {
      return { success: false, error: "Invalid email or password." };
    }
    throw err;
  }

  return { success: true, redirectTo: await getPostAuthRedirect() };
}
