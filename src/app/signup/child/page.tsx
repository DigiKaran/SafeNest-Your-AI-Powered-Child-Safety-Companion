
"use client";

import { AppLogo } from "@/components/app-logo";
import { ChildSignupForm } from "@/components/auth/child-signup-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useUser } from "@/firebase";
import { useProfile } from "@/context/profile-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ChildSignupPage() {
    const { user, isUserLoading } = useUser();
    const { setProfile } = useProfile();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && user) {
            setProfile('child');
            router.push('/games');
        }
    }, [user, isUserLoading, router, setProfile]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="flex flex-col items-center space-y-8 w-full max-w-md">
        <AppLogo className="scale-150" />
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-headline">
              Create a Child Account
            </CardTitle>
            <CardDescription>
              Enter your details and the secret PIN from your parent.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChildSignupForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
