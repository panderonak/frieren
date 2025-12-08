import { notFound } from "next/navigation";
import { PostVoteClient } from "@/components/post-vote/post-vote-client";
import type { Post, Vote } from "@/db/schema";
import { getServerSession } from "@/lib/get-session";

interface PostVoteServerProps {
  postId: string;
  initialVotesAmount?: number;
  initialVote?: Vote["type"] | null;
  getData?: () => Promise<(Post & { votes: Vote[] }) | undefined>;
}

/**
 * We split the PostVotes into a client and a server component to allow for dynamic data
 * fetching inside of this component, allowing for faster page loads via suspense streaming.
 * We also have to option to fetch this info on a page-level and pass it in.
 *
 */

const PostVoteServer = async ({
  postId,
  initialVotesAmount,
  initialVote,
  getData,
}: PostVoteServerProps) => {
  const session = await getServerSession();

  let _votesAmt: number = 0;
  let _currentVote: Vote["type"] | null | undefined;

  if (getData) {
    // fetch data in component
    const post = await getData();

    if (!post) return notFound();

    _votesAmt = post.votes.reduce((acc, vote) => {
      if (vote.type === "UP") return acc + 1;
      if (vote.type === "DOWN") return acc - 1;
      return acc;
    }, 0);

    _currentVote = post.votes.find(
      (vote) => vote.userId === session?.user?.id,
    )?.type;
  } else {
    // passed as props
    _votesAmt = initialVotesAmount ?? 0;
    _currentVote = initialVote;
  }

  return (
    <PostVoteClient
      postId={postId}
      initialVotesAmount={_votesAmt}
      initialVote={_currentVote}
    />
  );
};

export default PostVoteServer;
