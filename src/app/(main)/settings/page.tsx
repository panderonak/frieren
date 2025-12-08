import type { Metadata } from "next";
import { Suspense } from "react";
import { Settings } from "@/components/settings/settings";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  return (
    <Suspense fallback={<SettingsPageSkeleton />}>
      <Settings />
    </Suspense>
  );
}

export function SettingsPageSkeleton() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="space-y-6">
        {/* Header skeleton */}
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>

        {/* Profile information skeleton */}
        <div className="mb-8">
          <div className="flex items-start gap-4 mb-6">
            {/* Avatar skeleton */}
            <Skeleton className="size-16 rounded-full shrink-0" />

            <div className="flex-1 space-y-2">
              {/* Name skeleton */}
              <Skeleton className="h-7 w-48" />
              {/* Email skeleton */}
              <Skeleton className="h-4 w-64" />
              {/* Member since skeleton */}
              <Skeleton className="h-4 w-56 mt-2" />
            </div>
          </div>
        </div>

        {/* Tabs skeleton */}
        <div className="space-y-2">
          <Tabs className="space-y-2" defaultValue="profile">
            {/* Tab list skeleton */}
            <TabsList className="grid w-full grid-cols-5">
              {[...Array(5)].map((_, i) => (
                <TabsTrigger key={i} value={`tab-${i}`} disabled>
                  <Skeleton className="h-4 w-16" />
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Tab content skeleton */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-80 mt-2" />
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Form fields skeleton */}
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  );
}
