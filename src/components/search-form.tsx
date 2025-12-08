"use client";

import { useQuery } from "@tanstack/react-query";
import debounce from "lodash.debounce";
import { Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { useOnClickOutside } from "usehooks-ts";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { SidebarInput } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { client } from "@/lib/trpc";

export function SearchForm({ ...props }: React.ComponentProps<"form">) {
  const [input, setInput] = useState<string>("");
  const [debouncedInput, setDebouncedInput] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const commandRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useOnClickOutside(commandRef as RefObject<HTMLDivElement>, () => {
    setIsOpen(false);
  });

  // Debounce the input value
  const debouncedUpdate = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedInput(value);
      }, 300),
    [],
  );

  useEffect(() => {
    debouncedUpdate(input);
    return () => debouncedUpdate.cancel();
  }, [input, debouncedUpdate]);

  const {
    isFetching,
    data: queryResults,
    isFetched,
  } = useQuery({
    queryKey: ["search-query", debouncedInput],
    queryFn: async () => {
      if (!debouncedInput) return [];
      const result = await client.subreddit.searchCommunity.query({
        q: debouncedInput,
      });
      return result;
    },
    enabled: debouncedInput.length > 0,
  });

  return (
    <form {...props} onSubmit={(e) => e.preventDefault()}>
      <div className="relative" ref={commandRef}>
        <Label htmlFor="search" className="sr-only">
          Search
        </Label>
        <SidebarInput
          id="search"
          placeholder="Type to search..."
          className="h-8 pl-7"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setIsOpen(e.target.value.length > 0);
          }}
          onFocus={() => input.length > 0 && setIsOpen(true)}
        />
        <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />

        {/* Search Results Dropdown */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover text-popover-foreground shadow-md">
            <Command>
              <CommandList>
                {input.length > 0 &&
                  queryResults?.length === 0 &&
                  isFetched && <CommandEmpty>No results found.</CommandEmpty>}
                {isFetching && (
                  <div className="space-y-2 p-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
                        key={i}
                        className="flex items-center gap-2 rounded-md px-2 py-2"
                      >
                        <Skeleton className="size-5 rounded-full" />
                        <Skeleton className="h-5 w-[120px]" />
                      </div>
                    ))}
                  </div>
                )}
                {(queryResults?.length ?? 0) > 0 && !isFetching && (
                  <CommandGroup heading="Communities">
                    {queryResults?.map((subreddit) => (
                      <CommandItem
                        key={subreddit.id}
                        value={subreddit.name}
                        onSelect={() => {
                          router.push(`/f/${subreddit.name}`);
                          setIsOpen(false);
                          setInput("");
                        }}
                      >
                        <Users className="mr-2 size-4" />
                        <span>f/{subreddit.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </CommandList>
            </Command>
          </div>
        )}
      </div>
    </form>
  );
}
