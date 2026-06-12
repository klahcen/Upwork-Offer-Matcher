import { SignupForm } from "@/components/auth/signup-form";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Briefcase } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold text-text">
            <Briefcase className="h-6 w-6 text-accent" />
            Upwork Offer Matcher
          </Link>
          <p className="text-sm text-muted">Create an account to get started</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create account</CardTitle>
            <CardDescription>
              Sign up to import your CV and match Upwork offers.
            </CardDescription>
          </CardHeader>
          <div className="px-5 pb-5">
            <SignupForm />
          </div>
        </Card>
      </div>
    </div>
  );
}
