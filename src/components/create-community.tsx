"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, PersonIcon } from "@radix-ui/react-icons";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { client } from "@/lib/trpc";
import {
  type CreateSubredditPayload,
  SubredditValidator,
} from "@/lib/validators/subreddit";

export function CreateCommunityForm() {
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const router = useRouter();

  const { mutate: createCommunity, isPending } = useMutation({
    mutationFn: async (values: CreateSubredditPayload) => {
      const result = await client.subreddit.createSubreddit.mutate(values);
      return result;
    },

    onSuccess: (values) => {
      setIsSuccess(values.success);
      router.push(`/f/${values.name}`);
      toast.success(values.message);
      reset();
    },

    onError: (error) => {
      toast.error(error.message);
      reset();
    },
  });

  const onSubmit = (values: CreateSubredditPayload) => createCommunity(values);

  const form = useForm<z.infer<typeof SubredditValidator>>({
    resolver: zodResolver(SubredditValidator),
    defaultValues: {
      name: "",
    },
  });

  const { reset } = form;

  return (
    <div className="flex flex-col gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-6">
            {/* Header Section */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex flex-col items-center gap-2 font-medium">
                <div className="flex size-8 items-center justify-center rounded-md bg-accent">
                  <PersonIcon className="size-6" />
                </div>
              </div>
              <h1 className="text-xl font-bold">Create a Community</h1>
              <p className="text-center text-sm">
                Community names including capitalization cannot be changed.
              </p>
            </div>

            {/* Form Fields */}
            <div className="flex flex-col gap-6">
              <div className="grid gap-3">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Mage" {...field} />
                      </FormControl>
                      <FormDescription>
                        Choose a unique name for your community.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Submit Button */}
              <Button
                className="w-full"
                size="sm"
                disabled={isPending}
                type="submit"
              >
                {isSuccess ? (
                  <>
                    <CheckIcon />
                    Created
                  </>
                ) : isPending ? (
                  <>
                    <Spinner />
                    Creating...
                  </>
                ) : (
                  "Create"
                )}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
