import { LoginForm } from "@/components/auth/login-form";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Briefcase } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold text-text">
            <Briefcase className="h-6 w-6 text-accent" />
            Upwork Offer Matcher
          </Link>
          <p className="text-sm text-muted">Log in to access your dashboard</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>Enter your credentials to continue.</CardDescription>
          </CardHeader>
          <div className="px-5 pb-5">
            <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
              <LoginForm />
            </Suspense>
          </div>
        </Card>
      </div>
    </div>
  );
}
