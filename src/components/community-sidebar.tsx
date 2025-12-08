import { format } from "date-fns";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SubscribeLeaveToggle } from "@/components/subscribe-leave-toggle";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/db/db";
import { subscription } from "@/db/schema";
import { getServerSession } from "@/lib/get-session";

interface CommunitySidebarProps {
  params: Promise<{ slug: string | string[] | undefined }>;
}

export async function CommunitySidebar({ params }: CommunitySidebarProps) {
  const { slug } = await params;

  if (typeof slug !== "string") return notFound();

  const session = await getServerSession();

  const auth = session?.user;

  if (!auth) return redirect("/sign-in");

  const subreddit = await db.query.subreddit.findFirst({
    where: ({ name }, { eq }) => eq(name, slug),
    with: {
      posts: {
        with: {
          author: true,
          votes: true,
        },
      },
    },
  });

  if (!subreddit) return notFound();

  const subscriptionResult = await db.query.subscription.findFirst({
    where: ({ subredditId, userId }, { eq, and }) =>
      and(eq(userId, auth.id), eq(subredditId, subreddit.id)),
    with: {
      subreddit: true,
    },
  });

  const isSubscribed = !!subscriptionResult;

  const memberCount = await db.$count(
    subscription,
    eq(subscription.subredditId, subreddit.id),
  );
  return (
    <div className="overflow-hidden h-fit rounded-lg border border-gray-200 order-first md:order-last">
      <div className="px-6 py-4">
        <p className="font-semibold py-3">About f/{subreddit.name}</p>
      </div>
      <dl className="divide-y divide-gray-100 px-6 py-4 text-sm leading-6 bg-white">
        <div className="flex justify-between gap-x-4 py-3">
          <dt className="text-gray-500">Created</dt>
          <dd className="text-gray-700">
            <time dateTime={subreddit.created_at.toDateString()}>
              {format(subreddit.created_at, "MMMM d, yyyy")}
            </time>
          </dd>
        </div>
        <div className="flex justify-between gap-x-4 py-3">
          <dt className="text-gray-500">Members</dt>
          <dd className="flex items-start gap-x-2">
            <div className="text-gray-900">{memberCount}</div>
          </dd>
        </div>
        {subreddit.creatorId === session?.user?.id ? (
          <div className="flex justify-between gap-x-4 py-3">
            <dt className="text-gray-500">You created this community.</dt>
          </div>
        ) : null}

        {subreddit.creatorId !== session?.user?.id ? (
          <SubscribeLeaveToggle
            isSubscribed={isSubscribed}
            subredditId={subreddit.id}
            subredditName={subreddit.name}
          />
        ) : null}

        <Link
          className={buttonVariants({
            size: "sm",
            variant: "outline",
            className: "w-full mb-6",
          })}
          href={`/f/${slug}/submit`}
        >
          Create Post
        </Link>
      </dl>
    </div>
  );
}
