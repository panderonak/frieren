import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CustomFeed } from "@/components/homepage/custom-feed";
import { GeneralFeed } from "@/components/homepage/general-feed";
import { MaxWidthWrapper } from "@/components/max-width-wrapper";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/db/db";
import { getServerSession } from "@/lib/get-session";

export default function Home() {
  return (
    <section className="relative py-24 sm:py-32">
      <MaxWidthWrapper>
        <h1 className="font-bold text-2xl md:text-3xl">Your feed</h1>
        <Suspense fallback={<PostPreviewCardSkeleton />}>
          <div className="grid place-items-center grid-cols-1 gap-y-4 md:gap-x-4 py-6">
            <FeedContent />
          </div>
        </Suspense>
      </MaxWidthWrapper>
    </section>
  );
}

async function FeedContent() {
  const session = await getServerSession();
  const auth = session?.user;

  if (!auth) redirect("/sign-in");

  const user = await db.query.user.findFirst({
    where: ({ id }, { eq }) => eq(id, auth.id),
  });

  if (!user) redirect("/sign-in");

  return user ? <CustomFeed /> : <GeneralFeed />;
}

export function PostPreviewCardSkeleton() {
  return (
    <div className="w-full max-w-xl mx-auto py-6 font-sans border-b border-slate-900/10">
      {/* Header with avatar and metadata */}
      <div className="flex items-center gap-3 mb-3 px-1">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex items-baseline gap-2 flex-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      {/* Title section */}
      <div className="mb-4 pt-4">
        <Skeleton className="h-6 w-3/4" />
      </div>
      {/* Content card */}
      <div className="rounded-xl border border-slate-200 p-6 sm:p-8 overflow-hidden">
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
          <div className="py-12">
            <Skeleton className="h-40 w-full" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
      {/* Action buttons */}
      <div className="flex items-center gap-6 mt-4 px-3 pt-4">
        <Skeleton className="h-5 w-12" />
        <Skeleton className="h-5 w-12" />
      </div>
    </div>
  );
}
