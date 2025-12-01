"use client";

import { Button } from "@/components/ui/button";
import { signOut } from "@video/auth/client";
import {
  Clapperboard,
  Folder,
  HelpCircleIcon,
  Home,
  Image,
  Mic,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Input } from "./input";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "./sidebar";
import ThemeToggle from "./theme-toggle";

interface SidebarGroup {
  group_title: string;
  children: {
    title: string;
    href: string;
    icon: React.ComponentType<any>;
  }[];
}

const main = [
  {
    group_title: "Platform",
    children: [
      {
        title: "Home",
        href: "/home",
        icon: Home,
      },
      {
        title: "Projects",
        href: "/projects",
        icon: Folder,
      },
      {
        title: "Inspirations",
        href: "/inspirations",
        icon: Star,
      },
      {
        title: "Recently Deleted",
        href: "/recently-deleted",
        icon: Trash2,
      },
    ],
  },
  {
    group_title: "My Gallery",
    children: [
      {
        title: "Videos",
        href: "/my-gallery/videos",
        icon: Clapperboard,
      },
      {
        title: "Images",
        href: "/my-gallery/images",
        icon: Image,
      },
      {
        title: "Audio",
        href: "/my-gallery/audio",
        icon: Mic,
      },
    ],
  },
];

const footer = [
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
  {
    title: "Get Help",
    href: "/help",
    icon: HelpCircleIcon,
  },
  // {
  //   title: "Search",
  //   href: "/search",
  //   icon: Search,
  // },
];

const DashboardSidebar = ({
  ...props
}: React.ComponentProps<typeof Sidebar>) => {
  const pathname = usePathname();

  const router = useRouter();

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarGroup>
          {/* Logo */}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link href="/">
                  <span className="text-lg font-bold">Prezentive</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          {/* Create New Project Button */}
          <SidebarMenu>
            <SidebarMenuItem className="flex items-center gap-2">
              <Link href="/projects/create-new-project" className="w-full">
                <Button className="w-full justify-center">
                  <Plus />
                  <span>Create New Project</span>
                </Button>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        {/* Main Navigation */}
        {main.map((group) => (
          <SidebarGroup key={group.group_title}>
            <SidebarGroupLabel>{group.group_title}</SidebarGroupLabel>
            <SidebarMenu>
              {group.children.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarGroup>
          {/* Settings and Get Help */}
          <SidebarMenu>
            {footer.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                >
                  <Link href={item.href}>
                    <item.icon />
                    {item.title}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
            {/* User Account */}
            <DropdownMenu>
              <DropdownMenuTrigger className="w-full" asChild>
                <SidebarMenuItem key="user-account">
                  <SidebarMenuButton>
                    <UserIcon />
                    Account
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Billing</DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      signOut({
                        fetchOptions: {
                          onSuccess: () => router.push("/sign-in"),
                          onError: (error) =>
                            console.error("Sign out error:", error),
                        },
                      })
                    }
                  >
                    Log Out
                    {/* <Dialog>
                      <DialogTrigger>Log out</DialogTrigger>
                      <DialogContent>
                        <DialogHeader>Is it goodbye?</DialogHeader>
                        <DialogTitle>
                          Are you sure you want to log out?
                        </DialogTitle>
                        <DialogFooter>
                          <Button>Log out</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog> */}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  );
};

export const DashboardHeader = () => {
  return (
    <div className="flex items-center gap-2 p-4">
      <SidebarTrigger />
      <div className="relative">
        <Input placeholder="Search" className="pl-8 rounded-full shadow-none" />
        <Search className="size-4 text-muted-foreground absolute top-1/2 -translate-y-1/2 left-3" />
      </div>
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </div>
  );
};

export default DashboardSidebar;
