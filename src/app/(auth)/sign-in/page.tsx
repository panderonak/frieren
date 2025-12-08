import { Suspense } from "react";
import { SignInForm } from "@/components/signin-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function SignInPage() {
  return (
    <div className="bg-background w-full flex flex-1 items-center justify-center">
      <div className="w-full max-w-sm">
        <Suspense fallback={<SignInFormSkeleton />}>
          <SignInForm />
        </Suspense>
      </div>
    </div>
  );
}

function SignInFormSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* Icon and header section */}
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-md" />
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>

      {/* Form fields section */}
      <div className="flex flex-col gap-6">
        <div className="grid gap-3">
          {/* Email field */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-10 w-full" />
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-10 w-full" />
          </div>
        </div>

        {/* Sign in button */}
        <Skeleton className="h-10 w-full" />
      </div>

      {/* Divider */}
      <div className="relative flex items-center">
        <div className="grow border-t border-border" />
        <span className="mx-2 text-sm text-muted-foreground">Or</span>
        <div className="grow border-t border-border" />
      </div>

      {/* Social buttons */}
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>

      {/* Footer text */}
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
    </div>
  );
}
