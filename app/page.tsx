import { auth } from "@/lib/auth";
import { getPostAuthRedirect } from "@/lib/session";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArrowRight, Shield } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) {
    redirect(await getPostAuthRedirect());
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center">
      <div className="w-full max-w-2xl space-y-8 text-center">
        <section className="space-y-4">
          <Badge variant="info">Import only — no auto-apply</Badge>
          <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl">
            Upwork Offer Matcher
          </h1>
          <p className="mx-auto max-w-xl text-lg text-muted">
            Import Upwork job offers via Apify, compare them to your freelancer profile using
            Claude, and surface the best matches — so you can apply manually with confidence.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/signup">
              <Button size="lg">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="secondary">
                Log in
              </Button>
            </Link>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-3 text-left">
          <Card>
            <CardHeader>
              <CardTitle>CV Import</CardTitle>
              <CardDescription>Upload your CV to auto-generate your freelancer profile.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Claude Matching</CardTitle>
              <CardDescription>Structured analysis: score, decision, reasons, and proposal angle.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Manual Apply</CardTitle>
              <CardDescription>Draft proposals for review. You decide where to apply.</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm text-muted text-left">
          <Shield className="h-5 w-5 shrink-0 text-warning" />
          <p>
            <strong className="text-text">No Upwork account connection.</strong> This app imports
            public offers via Apify only. It does not auto-apply or submit proposals.
          </p>
        </div>
      </div>
    </div>
  );
}
