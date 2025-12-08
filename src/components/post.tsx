"use client";

import { MessageSquare, User2Icon } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { EditorOutput } from "@/components/editor-output";
import { PostVoteClient } from "@/components/post-vote/post-vote-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Post, User, Vote } from "@/db/schema";
import { formatTimeToNow } from "@/lib/formatTimeToNow";

type PartialVote = Pick<Vote, "type">;

interface PostPreviewCardProps {
  post: Post & {
    author: User;
    votes: Vote[];
  };
  votesAmount: number;
  subredditName: string;
  currentVote?: PartialVote;
  commentAmount: number;
}

export function PostPreviewCard({
  post,
  votesAmount,
  currentVote,
  subredditName,
  commentAmount,
}: PostPreviewCardProps) {
  const pRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full max-w-xl mx-auto py-6 font-sans border-b border-slate-900/10">
      <div className="flex items-center gap-3 mb-3 px-1">
        <Avatar className="size-10">
          <AvatarImage src={post.author.image || undefined} />
          <AvatarFallback>
            <User2Icon className="size-5 text-zinc-500" />
          </AvatarFallback>
        </Avatar>
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-zinc-900 text-base">
            {post.author.username}
          </span>
          <span className="text-zinc-500 text-sm">
            {formatTimeToNow(new Date(post.created_at))}
          </span>
          <a
            href={`/f/${subredditName}`}
            className="text-slate-500 hover:underline text-sm"
          >
            f/{subredditName}
          </a>
        </div>
      </div>

      <div className="mb-4 pt-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          <Link href={`/f/${subredditName}/post/${post.id}`}>
            — {post.title}
          </Link>
        </h2>
      </div>

      <div className="rounded-xl border border-slate-200 p-6 sm:p-8 overflow-hidden text-slate-900">
        <Link href={`/f/${subredditName}/post/${post.id}`}>
          <div
            className="relative w-full max-h-[400px] overflow-hidden text-base sm:text-lg leading-tight"
            ref={pRef}
          >
            <EditorOutput content={JSON.stringify(post.content)} />

            {pRef.current?.clientHeight === 400 && (
              <div className="absolute bottom-0 left-0 h-32 w-full bg-linear-to-t from-white to-transparent" />
            )}
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-6 mt-4 px-3 pt-4">
        <PostVoteClient
          postId={post.id}
          initialVotesAmount={votesAmount}
          initialVote={currentVote?.type}
          isPostCard={true}
        />

        <Link
          href={`/f/${subredditName}/post/${post.id}`}
          className="flex items-center gap-1.5 group text-zinc-500 hover:text-zinc-800 transition-colors"
        >
          <MessageSquare className="size-4.5" strokeWidth={1.5} />
          <span className="text-sm font-medium">{commentAmount}</span>
        </Link>
      </div>
    </div>
  );
}
