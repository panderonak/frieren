import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { VerifyEmailContent } from "@/components/verify-email-content";

export const metadata: Metadata = {
  title: "Verify Email",
};

const Page = () => {
  return (
    <Suspense fallback={<VerifyEmailSkeleton />}>
      <VerifyEmailContent />
    </Suspense>
  );
};

export default Page;

function VerifyEmailSkeleton() {
  return (
    <div className="flex min-h-[480px] flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-4 text-center">
        {/* Avatar skeleton */}
        <div className="flex items-center justify-center">
          <Skeleton className="size-12 rounded-full" />
        </div>

        {/* Title skeleton */}
        <Skeleton className="h-7 w-32" />

        {/* Description skeleton */}
        <div className="flex flex-col items-center gap-1.5">
          <Skeleton className="h-4 w-72" />
        </div>

        {/* Button skeleton */}
        <Skeleton className="mt-2 h-9 w-44" />
      </div>
    </div>
  );
}
