
"use client";

import { AppLogo } from "@/components/app-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ParentLoginForm } from "@/components/auth/parent-login-form";
import { ChildLoginForm } from "@/components/auth/child-login-form";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProfile } from "@/context/profile-context";

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const { setProfile } = useProfile();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
        // This is a simple way to decide profile.
        // A more robust app might store the profile type in Firestore or a custom claim.
        if (user.email) {
            setProfile('parent');
            router.push('/dashboard');
        } else {
            setProfile('child');
            router.push('/games');
        }
    }
  }, [user, isUserLoading, router, setProfile]);


  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="flex flex-col items-center space-y-8 w-full max-w-md">
        <AppLogo className="scale-150" />

        <Tabs defaultValue="parent" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="parent">Parent</TabsTrigger>
            <TabsTrigger value="child">Child</TabsTrigger>
          </TabsList>
          <TabsContent value="parent">
            <Card>
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-headline">
                  Parent Login
                </CardTitle>
                <CardDescription>
                  Enter your email below to login to your account
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <ParentLoginForm />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="child">
            <Card>
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-headline">
                  Child Login
                </CardTitle>
                <CardDescription>
                  Enter your username to play!
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <ChildLoginForm />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
