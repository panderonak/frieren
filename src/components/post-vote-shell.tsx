"use client";

import { ArrowFatDownIcon, ArrowFatUpIcon } from "@phosphor-icons/react";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function PostVoteShell() {
  return (
    <div className="flex flex-col items-center gap-4 sm:gap-0 pr-6 sm:w-20 pb-4 sm:pb-0">
      {/* upvote */}
      <div className={buttonVariants({ variant: "ghost", size: "icon" })}>
        <ArrowFatUpIcon weight="regular" className="size-5.5 text-zinc-500" />
      </div>

      {/* score */}
      <div className="text-center py-2 font-medium text-sm text-zinc-600">
        <Spinner />
      </div>

      {/* downvote */}
      <div className={buttonVariants({ variant: "ghost", size: "icon" })}>
        <ArrowFatDownIcon weight="regular" className="size-5.5 text-zinc-500" />
      </div>
    </div>
  );
}
