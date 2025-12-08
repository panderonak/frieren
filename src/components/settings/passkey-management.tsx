"use client";

import type { Passkey } from "@better-auth/passkey";
import { zodResolver } from "@hookform/resolvers/zod";
import { Key, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { passkey } from "@/lib/auth-client";

const passkeySchema = z.object({
  name: z.string().min(1),
});

type PasskeyForm = z.infer<typeof passkeySchema>;

export function PasskeyManagement({ passkeys }: { passkeys: Passkey[] }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();
  const form = useForm<PasskeyForm>({
    resolver: zodResolver(passkeySchema),
    defaultValues: {
      name: "",
    },
  });

  const submitting = form.formState.isSubmitting;

  async function handleAddPasskey(data: PasskeyForm) {
    await passkey.addPasskey(data, {
      onError: (error) => {
        toast.error(error.error.message || "Failed to add passkey");
      },
      onSuccess: () => {
        router.refresh();
        setIsDialogOpen(false);
      },
    });
  }

  async function handleDeletePasskey(passkeyId: string) {
    setDeletingId(passkeyId);

    const { error } = await passkey.deletePasskey({ id: passkeyId });

    if (error) {
      toast.error(error.message || "Unable to delete the passkey.");
    } else {
      toast.success("Passkey deleted successfully!");
      router.refresh();
    }

    setDeletingId(null);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Key className="size-5" />
          <div>
            <CardTitle>Passkeys</CardTitle>
            <CardDescription>Manage your WebAuthn passkeys</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {passkeys.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>No passkeys yet</CardTitle>
                <CardDescription>
                  Add your first passkey for secure, passwordless
                  authentication.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="space-y-4">
              {passkeys.map((passkey) => (
                <div
                  key={passkey.id}
                  className="flex justify-between items-center p-3 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                >
                  <div>
                    <p className="font-medium">{passkey.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Added on{" "}
                      {new Date(passkey.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        disabled={deletingId === passkey.id}
                      >
                        {deletingId === passkey.id ? <Spinner /> : <Trash2 />}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete your account and remove your data from our
                          servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeletePasskey(passkey.id)}
                        >
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          )}
          <Dialog
            open={isDialogOpen}
            onOpenChange={(open) => {
              if (open) form.reset();
              setIsDialogOpen(open);
            }}
          >
            <DialogTrigger asChild>
              <Button>New Passkey</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Passkey</DialogTitle>
                <DialogDescription>
                  Create a new passkey for secure, passwordless authentication.
                </DialogDescription>
              </DialogHeader>

              <Form {...form}>
                <form
                  className="space-y-4"
                  onSubmit={form.handleSubmit(handleAddPasskey)}
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Spinner />
                        Adding...
                      </>
                    ) : (
                      "Add"
                    )}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
