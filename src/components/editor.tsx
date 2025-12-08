"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon } from "@radix-ui/react-icons";
import { useMutation } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import TextareaAutosize from "react-textarea-autosize";
import { toast } from "sonner";
import RichTextEditor from "@/components/tiptap-templates/simple/simple-editor";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { client } from "@/lib/trpc";
import { type PostCreationRequest, PostValidator } from "@/lib/validators/post";

interface EditorProps {
  subredditId: string;
}

export function Editor({ subredditId }: EditorProps) {
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const router = useRouter();
  const pathname = usePathname();
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<PostCreationRequest>({
    resolver: zodResolver(PostValidator),
    defaultValues: {
      subredditId,
      title: "",
      content: "",
    },
  });

  const { mutate: createPost, isPending } = useMutation({
    mutationFn: async (values: PostCreationRequest) => {
      const result = await client.subreddit.createSubredditPost.mutate(values);
      return result;
    },
    onSuccess: (values) => {
      setIsSuccess(values.success);
      const parentPath = pathname.split("/").slice(0, -1).join("/");
      router.push(parentPath);

      router.refresh();

      reset();

      toast.success(values.message);
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  useEffect(() => {
    if (Object.keys(errors).length) {
      for (const [, value] of Object.entries(errors)) {
        toast.error((value as { message: string }).message);
      }
    }
  }, [errors]);

  const { ref: titleRegisterRef, ...titleRest } = register("title");

  const onSubmit = (values: PostCreationRequest) => {
    createPost(values);
  };

  return (
    <div className="w-full">
      <form className="w-full" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center justify-end gap-x-2.5 mb-5">
          <Button disabled={isPending} type="submit">
            {isSuccess ? (
              <>
                <CheckIcon />
                Posted
              </>
            ) : isPending ? (
              <>
                <Spinner />
                Posting...
              </>
            ) : (
              "Post"
            )}
          </Button>
        </div>
        <div className="prose prose-stone dark:prose-invert p-4 rounded-lg border border-zinc-200 w-full max-w-none">
          <TextareaAutosize
            ref={(e) => {
              titleRegisterRef(e);
              titleRef.current = e;
            }}
            {...titleRest}
            placeholder="Title"
            className="w-full resize-none appearance-none overflow-hidden bg-transparent text-3xl font-bold focus:outline-none"
          />

          <Controller
            name="content"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                content={field.value || ""}
                onChange={field.onChange}
                editable={true}
              />
            )}
          />
        </div>
      </form>
    </div>
  );
}
