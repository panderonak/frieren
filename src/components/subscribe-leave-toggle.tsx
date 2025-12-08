"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { client } from "@/lib/trpc";
import type { SubscribeToSubredditPayload } from "@/lib/validators/subreddit";

interface SubscribeLeaveToggleProps {
  isSubscribed: boolean;
  subredditId: string;
  subredditName: string;
}

export function SubscribeLeaveToggle({
  isSubscribed,
  subredditId,
  subredditName,
}: SubscribeLeaveToggleProps) {
  const router = useRouter();

  const { mutate: subscribe, isPending: isSubscribing } = useMutation({
    mutationFn: async (values: SubscribeToSubredditPayload) => {
      const result = await client.subreddit.subscribeSubreddit.mutate(values);
      return result;
    },

    onSuccess: (data) => {
      startTransition(() => {
        router.refresh();
      });
      toast.success(`${data.message} f/${subredditName}`);
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutate: unsubscribe, isPending: isUnsubscribing } = useMutation({
    mutationFn: async (values: SubscribeToSubredditPayload) => {
      const result = await client.subreddit.unsubscribeSubreddit.mutate(values);
      return result;
    },

    onSuccess: (data) => {
      startTransition(() => {
        router.refresh();
      });
      toast.success(data.message);
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  return isSubscribed ? (
    <Button
      size="sm"
      className="w-full mt-1 mb-4"
      disabled={isUnsubscribing}
      onClick={() => unsubscribe({ subredditId })}
    >
      {isUnsubscribing ? (
        <>
          <Spinner />
          Leaving...
        </>
      ) : (
        "Leave community"
      )}
    </Button>
  ) : (
    <Button
      size="sm"
      className="w-full mt-1 mb-4"
      disabled={isSubscribing}
      onClick={() => subscribe({ subredditId })}
    >
      {isSubscribing ? (
        <>
          <Spinner />
          Joining...
        </>
      ) : (
        "Join to post"
      )}
    </Button>
  );
}
