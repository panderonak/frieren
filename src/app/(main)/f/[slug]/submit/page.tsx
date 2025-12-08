import { Suspense } from "react";
import { SubmitContent } from "@/components/submit-content";
import { Skeleton } from "@/components/ui/skeleton";

interface PageProps {
  params: Promise<{
    slug: string | string[] | undefined;
  }>;
}

const Page = ({ params }: PageProps) => {
  return (
    <Suspense fallback={<CreatePostSkeleton />}>
      <SubmitContent params={params} />
    </Suspense>
  );
};

export default Page;

function CreatePostSkeleton() {
  return (
    <div className="flex flex-col items-start gap-6">
      {/* Header Skeleton */}
      <div className="border-b border-gray-200 pb-5 w-full">
        <div className="-ml-2 -mt-2 flex flex-wrap items-baseline gap-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>

      {/* Editor Container Skeleton */}
      <div className="w-full">
        {/* Post Button Skeleton */}
        <div className="flex items-center justify-end gap-x-2.5 mb-5">
          <Skeleton className="h-10 w-20 rounded-md" />
        </div>

        {/* Editor Area Skeleton */}
        <div className="prose prose-stone dark:prose-invert p-4 rounded-lg border border-zinc-200 w-full max-w-none">
          {/* Title Input Skeleton */}
          <Skeleton className="h-9 w-48 mb-6" />

          {/* Toolbar Skeleton */}
          <div className="flex items-center gap-2 mb-6 py-2 border-b border-zinc-200">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <div className="w-px h-6 bg-zinc-200" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <div className="w-px h-6 bg-zinc-200" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-20 rounded" />
          </div>

          {/* Content Area Skeleton */}
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="pt-4 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
