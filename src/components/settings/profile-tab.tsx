"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { changeEmail, updateUser } from "@/lib/auth-client";

const profileUpdateSchema = z.object({
  name: z.string().min(1),
  email: z.email({ error: "Please enter a valid email" }),
  username: z
    .string()
    .min(5, { error: "Username can't be less than 5 characters" })
    .max(10, { error: "Username can't be greater than 10 characters" }),
});

type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;

interface ProfileTabProps {
  user: {
    email: string;
    name: string;
    username: string;
  };
}

export function ProfileTab({ user }: ProfileTabProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: user,
    mode: "onChange",
  });

  const { handleSubmit, reset, formState } = form;
  const { isSubmitting, isDirty } = formState;

  const onCancel = () => {
    reset(user);
    setIsEditing(false);
  };

  async function onSubmit({ email, name, username }: ProfileUpdateValues) {
    try {
      const promises = [
        updateUser({
          name,
          username,
        }),
      ];

      if (email !== user.email) {
        promises.push(
          changeEmail({
            newEmail: email,
            callbackURL: "/dashboard",
          }),
        );
      }

      const res = await Promise.all(promises);

      const updateUserResult = res[0];
      const emailResult = res[1] ?? { error: false };

      if (updateUserResult?.error) {
        toast.error(
          updateUserResult.error.message || "Unable to update profile",
        );
        return;
      }

      if (emailResult?.error) {
        toast.error(emailResult.error.message || "Unable to change email");
        return;
      }

      // success: reset the form to the saved values and exit edit mode
      reset({ name, email, username });
      setIsEditing(false);

      if (email !== user.email) {
        toast.success(
          "You need to verify your new email address to complete the change.",
        );
      } else {
        toast.success("Profile updated successfully");
      }

      router.refresh();
    } catch (err) {
      console.error("Unexpected error updating profile:", err);
      toast.error("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Update your personal information</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={!isEditing} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} disabled={!isEditing} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input type="text" {...field} disabled={!isEditing} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              {isEditing ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size={"sm"}
                    onClick={onCancel}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>

                  <Button
                    size="sm"
                    type="submit"
                    disabled={!isDirty || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner />
                        Updating...
                      </>
                    ) : (
                      "Update"
                    )}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  size={"sm"}
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
