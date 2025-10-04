"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Gamepad2,
  Clapperboard,
  Bot,
  LogOut,
  UserRound,
  Baby,
} from "lucide-react";
import { AppLogo } from "./app-logo";
import { Separator } from "./ui/separator";
import type { Profile } from "@/context/profile-context";
import { useProfile } from "@/context/profile-context";
import { Button } from "./ui/button";

const parentNavItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/games", icon: Gamepad2, label: "Mind Games" },
  { href: "/content", icon: Clapperboard, label: "Content Hub" },
  { href: "/assistant", icon: Bot, label: "AI Assistant" },
];

const childNavItems = [
  { href: "/games", icon: Gamepad2, label: "Mind Games" },
  { href: "/content", icon: Clapperboard, label: "Fun Zone" },
  { href: "/assistant", icon: Bot, label: "Safey Friend" },
];

export function AppSidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const { setProfile } = useProfile();
  const navItems = profile === "parent" ? parentNavItems : childNavItems;
  const otherProfile: Profile = profile === 'parent' ? 'child' : 'parent';

  return (
    <>
      <SidebarHeader>
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="gap-4">
        <Separator />
         <Button variant="ghost" onClick={() => setProfile(otherProfile)} className="w-full justify-start">
            {otherProfile === 'parent' ? <UserRound className="mr-2 h-4 w-4" /> : <Baby className="mr-2 h-4 w-4" />}
            Switch to {otherProfile === 'parent' ? 'Parent' : 'Child'} View
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <LogOut />
            <span>Switch Profile</span>
          </Link>
        </Button>
      </SidebarFooter>
    </>
  );
}
