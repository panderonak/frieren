"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { changePassword } from "@/lib/auth-client";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
  revokeOtherSessions: z.boolean(),
});

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm() {
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      revokeOtherSessions: true,
    },
  });

  async function onSubmit({
    currentPassword,
    newPassword,
    revokeOtherSessions,
  }: ChangePasswordValues) {
    const { error } = await changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions,
    });
    if (error) {
      toast.error(error.message || "Failed to change password");
    } else {
      toast.success("Password changed successfully");
      form.reset();
    }
  }

  const { reset, formState } = form;
  const { isSubmitting } = formState;

  const onCancel = () => {
    reset();
    setShowPasswordForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="font-medium">Change Password</p>
          <p className="text-sm text-muted-foreground">
            Update your password regularly
          </p>
        </div>
        {/* <Button
          variant={showPasswordForm ? "outline" : "default"}
          onClick={() => setShowPasswordForm(!showPasswordForm)}
        >
          {showPasswordForm ? "Cancel" : "Change Password"}
        </Button> */}

        <div>
          {showPasswordForm ? (
            <Button
              type="button"
              variant="outline"
              size={"sm"}
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          ) : (
            <Button
              type="button"
              size={"sm"}
              onClick={() => setShowPasswordForm(true)}
            >
              Edit
            </Button>
          )}
        </div>
      </div>

      {showPasswordForm && (
        <div className="mt-4 space-y-4 pt-4 border-t">
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                control={form.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Password</FormLabel>
                    <FormControl>
                      <PasswordInput {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <PasswordInput {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="revokeOtherSessions"
                render={({ field }) => (
                  <FormItem className="flex">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel>Log out other sessions</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button size="sm" type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner />
                    Changing...
                  </>
                ) : (
                  "Change"
                )}
              </Button>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}
