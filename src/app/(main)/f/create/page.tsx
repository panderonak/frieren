import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreateCommunityForm } from "@/components/create-community";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/db/db";
import { getServerSession } from "@/lib/get-session";

export const metadata: Metadata = {
  title: "Create Community",
};

export default function Page() {
  return (
    <Suspense fallback={<CreateCommunityFormSkeleton />}>
      <CreateCommunityContent />
    </Suspense>
  );
}

async function CreateCommunityContent() {
  const session = await getServerSession();
  const auth = session?.user;

  if (!auth) redirect("/sign-in");

  const user = await db.query.user.findFirst({
    where: ({ id }, { eq }) => eq(id, auth.id),
  });

  if (!user) redirect("/sign-in");

  return (
    <div className="w-full flex-1 flex items-center justify-center">
      <div className="w-full max-w-sm px-4">
        <CreateCommunityForm />
      </div>
    </div>
  );
}

function CreateCommunityFormSkeleton() {
  return (
    <div className="w-full flex-1 flex items-center justify-center">
      <div className="w-full max-w-sm px-4">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-6">
            {/* Header skeleton */}
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-8 rounded-md" />

              <div className="flex flex-col items-center gap-2">
                <Skeleton className="h-4 w-48 rounded-md" />
                <Skeleton className="h-3 w-64 rounded-md" />
              </div>
            </div>
            {/* Form fields skeleton */}
            <div className="flex flex-col gap-6">
              <div className="grid gap-3">
                <div className="space-y-3">
                  {/* Label */}
                  <Skeleton className="h-3 w-10 rounded" />
                  {/* Input */}
                  <Skeleton className="h-7 rounded-md" />
                  {/* Description */}
                  <Skeleton className="h-2.5 w-56 rounded" />
                </div>
              </div>
              {/* Submit button skeleton */}
              <div>
                <Skeleton className="h-8 px-4 py-2 bg-foreground rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
