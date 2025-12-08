import { z } from "zod";

export const CommentValidator = z.object({
  postId: z.uuid(),
  text: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty.")
    .max(5000, "Comment is too long. Please shorten it to 5000 characters."),
  replyToId: z.uuid().optional(),
});

export type CommentRequest = z.infer<typeof CommentValidator>;
