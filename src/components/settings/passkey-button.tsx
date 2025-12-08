"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { GoPasskeyFill } from "react-icons/go";
import { Button } from "@/components/ui/button";
import { signIn, useSession } from "@/lib/auth-client";

export function PasskeyButton() {
  const router = useRouter();
  const { refetch } = useSession();

  useEffect(() => {
    signIn.passkey(
      { autoFill: true },
      {
        onSuccess() {
          refetch();
          router.push("/");
        },
      },
    );
  }, [router, refetch]);

  async function onSubmit() {
    signIn.passkey(undefined, {
      onSuccess() {
        refetch();
        router.push("/");
      },
    });
  }

  return (
    // <Button
    //   variant="outline"
    //   type="button"
    //   className="w-full"
    //   onClick={onSubmit}
    // >
    //   Use Passkey
    // </Button>

    <Button variant="outline" type="button" onClick={onSubmit}>
      <GoPasskeyFill />
      <span className="sr-only">Login with Passkey</span>
    </Button>
  );
}
