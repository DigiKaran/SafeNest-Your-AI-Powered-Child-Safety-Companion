"use client";

import { useUser } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/context/profile-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const { profile } = useProfile();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user || !profile) {
    return (
      <div className="flex min-h-screen w-full">
        <div className="hidden md:block w-64 p-4">
           <Skeleton className="w-full h-8 mb-4"/>
           <Skeleton className="w-full h-8 mb-2"/>
           <Skeleton className="w-full h-8 mb-2"/>
           <Skeleton className="w-full h-8 mb-2"/>
        </div>
        <div className="flex-1 p-4">
            <Skeleton className="w-24 h-8 mb-4"/>
            <Skeleton className="w-full h-96"/>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <AppSidebar profile={profile} />
        <SidebarRail />
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
