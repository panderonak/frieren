import { Suspense } from "react";
import { PostPreviewCardSkeleton } from "@/app/page";
import { CommunityContent } from "@/components/community-content";

interface PageProps {
  params: Promise<{
    slug: string | string[] | undefined;
  }>;
}

const Page = async ({ params }: PageProps) => {
  return (
    <Suspense fallback={<PostPreviewCardSkeleton />}>
      <CommunityContent params={params} />
    </Suspense>
  );
};

export default Page;
