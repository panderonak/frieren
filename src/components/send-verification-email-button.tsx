"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { sendVerificationEmail } from "@/lib/auth-client";

interface SendVerificationEmailButtonProps {
  email: string;
  cooldownSeconds?: number;
}

export function SendVerificationEmailButton({
  email,
  cooldownSeconds = 30,
}: SendVerificationEmailButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeToNextResend, setTimeToNextResend] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startEmailVerificationCountdown = useCallback(
    (time = cooldownSeconds) => {
      setTimeToNextResend(time);

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      intervalRef.current = setInterval(() => {
        setTimeToNextResend((prevTime) => {
          const newTime = prevTime - 1;

          if (newTime <= 0) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            return 0;
          }
          return newTime;
        });
      }, 1000);
    },
    [cooldownSeconds],
  );

  const resendVerificationEmail = useCallback(async () => {
    setIsSubmitting(true);

    try {
      console.table(["I am here in verification email function"]);
      const { error } = await sendVerificationEmail({
        email,
        callbackURL: "/email-verified",
      });

      console.log("I am after here in verification email function");

      if (error) {
        toast.error(error.message || "Something went wrong");
      } else {
        toast.success("Email sent successfully");
        startEmailVerificationCountdown();
      }
    } finally {
      setIsSubmitting(false);
      console.log("I verification email sent function");
    }
  }, [email, startEmailVerificationCountdown]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const isDisabled = isSubmitting || timeToNextResend > 0;

  const buttonText =
    timeToNextResend > 0 ? `Send Email (${timeToNextResend})` : "Send Email";

  return (
    <Button
      size="sm"
      disabled={isDisabled}
      onClick={resendVerificationEmail}
      aria-label={isSubmitting ? "Sending verification email" : buttonText}
    >
      {isSubmitting ? (
        <>
          <Spinner />
          Sending...
        </>
      ) : (
        buttonText
      )}
    </Button>
  );
}
