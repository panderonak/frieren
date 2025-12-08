import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordContent } from "@/components/reset-password-content";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Reset Password",
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token: string }>;
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <div className="bg-background w-full flex flex-1 items-center justify-center">
      <div className="w-full max-w-sm">
        <Suspense fallback={<ResetPasswordSkeleton />}>
          <ResetPasswordContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

function ResetPasswordSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2">
        {/* Title skeleton */}
        <Skeleton className="h-8 w-48" />
        {/* Subtitle skeleton */}
        <Skeleton className="h-5 w-64" />
      </div>
      <div className="flex flex-col gap-6">
        <div className="grid gap-3">
          {/* New Password Label and Input */}
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          {/* Confirm Password Label and Input */}
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        {/* Reset Password Button */}
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    </div>
  );
}
