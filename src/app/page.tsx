"use client";

import { useUser } from "@/firebase";
import { useProfile } from "@/context/profile-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const { profile, setProfile } = useProfile();
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) {
      return;
    }
    if (!user) {
      router.push('/login');
    } else {
        // Simple default profile logic
        if (profile === null) {
            // Check firestore for profile type if not set
            // For now, default to parent. A real app might have a selection screen.
            setProfile('parent'); 
        }

        if(profile === 'parent') {
            router.push('/dashboard');
        } else if (profile === 'child') {
            router.push('/games');
        }
    }
  }, [user, isUserLoading, profile, setProfile, router]);

  return (
     <div className="flex min-h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <Skeleton className="w-48 h-12"/>
            <Skeleton className="w-96 h-64"/>
        </div>
      </div>
  );
}
