import { CherryIcon, SquareTerminal } from "lucide-react";
import { unauthorized } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { NavPages } from "@/components/nav-pages";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getServerSession } from "@/lib/get-session";

const data = {
  navMain: [
    {
      title: "Your Communities",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "History",
          url: "#",
        },
        {
          title: "Starred",
          url: "#",
        },
        {
          title: "Settings",
          url: "#",
        },
      ],
    },
  ],
};

// export async function AppSidebar({
//   ...props
// }: React.ComponentProps<typeof Sidebar>) {
export function AppSidebarShell({
  children,
  ...props
}: React.ComponentProps<typeof Sidebar> & { children: React.ReactNode }) {
  // const session = await getServerSession();

  // const user = session?.user;

  // if (!user) unauthorized();

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <CherryIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Frieren</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavPages />
      </SidebarContent>
      {/* <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter> */}

      <SidebarFooter>
        {/* Dynamic content goes here */}
        {children}
      </SidebarFooter>
    </Sidebar>
  );
}

export async function AppSidebarUser() {
  const session = await getServerSession();
  const user = session?.user;

  if (!user) unauthorized();

  return <NavUser user={user} />;
}
