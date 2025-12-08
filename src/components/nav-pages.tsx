"use client";

import { type LucideIcon, Settings, Skull, Smartphone } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type Page = {
  name: string;
  url: string;
  icon: LucideIcon;
};

const pages: Page[] = [
  {
    name: "General Feed",
    url: "/",
    icon: Smartphone,
  },
  {
    name: "Create Community",
    url: "/f/create",
    icon: Skull,
  },
  {
    name: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

export function NavPages() {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Pages</SidebarGroupLabel>
      <SidebarMenu>
        {pages.map((item) => (
          <SidebarMenuItem key={item.name}>
            <SidebarMenuButton asChild>
              <a href={item.url}>
                <item.icon />
                <span>{item.name}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
