import { AppShell } from "@/components/layout/AppShell";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Upwork Offer Matcher",
  description:
    "Import Upwork offers via Apify, rank them against your profile with Claude, and decide where to apply manually.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SessionProvider>
          <ThemeProvider>
            <AppShell userName={session?.user?.name}>{children}</AppShell>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
