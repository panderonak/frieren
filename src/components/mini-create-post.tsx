"use client";

import { ImageIcon } from "@radix-ui/react-icons";
import { Link, User2Icon } from "lucide-react";
import { notFound, usePathname, useRouter } from "next/navigation";
// import type { Session } from 'better-auth';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Session } from "@/lib/auth";

interface MiniCreatePostProps {
  session: Session | null;
}

export function MiniCreatePost({ session }: MiniCreatePostProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (!session) return notFound();

  const user = session.user;

  return (
    <ul>
      <li className="overflow-hidden rounded-md bg-white shadow">
        <div className="h-full px-6 py-4 flex justify-between gap-6">
          <div className="relative">
            <Avatar>
              {user.image ? (
                <AvatarImage
                  src={user.image}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <AvatarFallback>
                  <User2Icon className="size-4" />
                </AvatarFallback>
              )}
            </Avatar>

            <span className="absolute bottom-0 right-0 rounded-full w-3 h-3 bg-green-500 outline-2 outline-white" />
          </div>
          <Input
            onClick={() => router.push(`${pathname}/submit`)}
            readOnly
            placeholder="Create Post"
          />
          <Button
            onClick={() => router.push(`${pathname}/submit`)}
            variant="ghost"
          >
            <ImageIcon className="text-zinc-600 size-5" />
          </Button>
          <Button
            onClick={() => router.push(`${pathname}/submit`)}
            variant="ghost"
          >
            <Link className="text-zinc-600 size-5" />
          </Button>
        </div>
      </li>
    </ul>
  );
}
