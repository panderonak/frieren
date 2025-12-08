import { Suspense } from "react";
import { TwoFactorContent } from "@/components/two-factor-content";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default async function Page() {
  return (
    <div className="bg-background w-full flex flex-1 items-center justify-center">
      <div className="w-full max-w-sm">
        <Suspense fallback={<TwoFactorSkeleton />}>
          <TwoFactorContent />
        </Suspense>
      </div>
    </div>
  );
}

function TwoFactorSkeleton() {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <Skeleton className="h-8 w-64 mx-auto" />
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Tabs skeleton */}
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>

          {/* Form content skeleton */}
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
