import { notFound } from "next/navigation";
import { Editor } from "@/components/editor";
import { db } from "@/db/db";

interface SubmitContentProps {
  params: Promise<{ slug: string | string[] | undefined }>;
}

export async function SubmitContent({ params }: SubmitContentProps) {
  const { slug } = await params;

  if (typeof slug !== "string") return notFound();

  const subreddit = await db.query.subreddit.findFirst({
    where: ({ name }, { eq }) => eq(name, slug),
  });

  if (!subreddit) return notFound();

  return (
    <div className="flex flex-col items-start gap-6">
      <div className="border-b border-gray-200 pb-5">
        <div className="-ml-2 -mt-2 flex flex-wrap items-baseline">
          <h3 className="ml-2 mt-2 text-base font-semibold leading-6 text-gray-900">
            Create Post
          </h3>
          <p className="ml-2 mt-1 truncate text-sm text-gray-500">
            in f/{slug}
          </p>
        </div>
      </div>

      <Editor subredditId={subreddit.id} />
    </div>
  );
}
