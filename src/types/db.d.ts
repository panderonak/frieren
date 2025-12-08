import type { Comment, Post, Subreddit, User, Vote } from "@/db/schema";

export type ExtendedPost = Post & {
  subreddit: Subreddit;
  votes: Vote[];
  author: User;
  comments: Comment[];
};

export type ReplyComment = Comment & {
  votes: CommentVote[];
  author: Pick<User, "id" | "name" | "email" | "image" | "username">;
};

export type ExtendedComment = Comment & {
  votes: CommentVote[];
  author: Pick<User, "id" | "name" | "email" | "image" | "username">;
  replies: ReplyComment[];
};

export interface CommentWithRelations extends Comment {
  author: Pick<User, "id" | "name" | "email" | "image" | "username">;
  votes: CommentVote[];
  replies: CommentWithRelations[];
}

export interface InfiniteCommentsResponse {
  comments: CommentWithRelations[];
  nextCursor?: number | null;
}
