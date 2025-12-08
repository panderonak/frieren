import { Suspense } from "react";
import { CommunitySidebar } from "@/components/community-sidebar";
import { Skeleton } from "@/components/ui/skeleton";

interface LayoutProps {
  params: Promise<{
    slug: string | string[] | undefined;
  }>;
  children: React.ReactNode;
}

const Layout = async ({ children, params }: LayoutProps) => {
  return (
    <div className="max-w-7xl mx-auto h-full pt-12">
      <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 md:gap-x-4 py-6">
          <ul className="flex flex-col col-span-2 space-y-6">{children}</ul>

          <Suspense fallback={<CommunityInfoSkeleton />}>
            <CommunitySidebar params={params} />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default Layout;

export function CommunityInfoSkeleton() {
  return (
    <div className="overflow-hidden h-fit rounded-lg border border-gray-200">
      <div className="px-6 py-4">
        <Skeleton className="h-6 w-48" />
      </div>
      <dl className="divide-y divide-gray-100 px-6 py-4 text-sm leading-6 bg-white">
        {/* Created date row */}
        <div className="flex justify-between gap-x-4 py-3">
          <dt className="text-gray-500">
            <Skeleton className="h-4 w-16" />
          </dt>
          <dd className="text-gray-700">
            <Skeleton className="h-4 w-32" />
          </dd>
        </div>

        {/* Members count row */}
        <div className="flex justify-between gap-x-4 py-3">
          <dt className="text-gray-500">
            <Skeleton className="h-4 w-20" />
          </dt>
          <dd className="flex items-start gap-x-2">
            <Skeleton className="h-4 w-8" />
          </dd>
        </div>

        {/* Leave community button */}
        <div className="py-3">
          <Skeleton className="h-10 w-full rounded-md" />
        </div>

        {/* Create post button */}
        <div className="py-3">
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </dl>
    </div>
  );
}
