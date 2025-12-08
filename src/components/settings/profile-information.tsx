import { AvatarFallback } from "@radix-ui/react-avatar";
import { format } from "date-fns";
import { User2Icon } from "lucide-react";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/auth";

interface ProfileInformationProps {
  user: User;
}

export function ProfileInformation({ user }: ProfileInformationProps) {
  return (
    <div className="mb-8">
      <div className="flex items-start gap-4 mb-6">
        <Avatar className="size-16">
          {user.image && <AvatarImage src={user.image} alt={user.name} />}

          <AvatarFallback className="flex items-center justify-center size-16">
            <User2Icon className="text-zinc-500" />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground">{user.name}</h1>
          <p className="text-muted-foreground">{user.email}</p>
          <p className="text-sm text-muted-foreground mt-1">
            Member since {format(user.createdAt, "MMMM d, yyyy")}
          </p>
        </div>
      </div>
    </div>
  );
}
