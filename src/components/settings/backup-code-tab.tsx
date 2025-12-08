"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { Button } from "@/components/ui/button";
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
import { twoFactor } from "@/lib/auth-client";

const backupCodeSchema = z.object({
  code: z.string().min(1),
});

type BackupCodeValues = z.infer<typeof backupCodeSchema>;

export function BackupCodeTab() {
  const router = useRouter();

  const form = useForm<BackupCodeValues>({
    resolver: zodResolver(backupCodeSchema),
    defaultValues: {
      code: "",
    },
  });

  const { isSubmitting } = form.formState;

  const { handleSubmit } = form;

  async function onSubmit({ code }: BackupCodeValues) {
    const { error } = await twoFactor.verifyBackupCode({ code });

    if (error) {
      toast.error(error.message || "Unable to verify the code.");
    } else {
      router.push("/");
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Backup Code</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Verifying...
            </>
          ) : (
            "Verify"
          )}
        </Button>
      </form>
    </Form>
  );
}
