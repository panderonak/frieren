import { redirect, unauthorized } from "next/navigation";
import { SendVerificationEmailButton } from "@/components/send-verification-email-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getServerSession } from "@/lib/get-session";

export async function VerifyEmailContent() {
  const session = await getServerSession();
  const user = session?.user;

  if (!user) unauthorized();

  if (user.emailVerified) {
    redirect("/settings");
  }

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="default">
          <Avatar className="size-12">
            <AvatarImage
              src="https://github.com/shadcn.png"
              className="grayscale"
            />
            <AvatarFallback>LR</AvatarFallback>
          </Avatar>
        </EmptyMedia>
        <EmptyTitle>{user.name}</EmptyTitle>
        <EmptyDescription>
          Click the button below to receive a verification email.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <SendVerificationEmailButton email={user.email} />
      </EmptyContent>
    </Empty>
  );
}
