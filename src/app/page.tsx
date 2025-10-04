"use client";

import { useRouter } from "next/navigation";
import { UserRound, Baby } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppLogo } from "@/components/app-logo";
import { useProfile } from "@/context/profile-context";
import { useEffect } from "react";

export default function ProfileSelectionPage() {
  const router = useRouter();
  const { setProfile } = useProfile();

  // Reset profile on landing
  useEffect(() => {
    setProfile(null);
  }, [setProfile]);

  const handleProfileSelect = (profile: "parent" | "child") => {
    setProfile(profile);
    if (profile === "parent") {
      router.push("/dashboard");
    } else {
      router.push("/games");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="flex flex-col items-center space-y-8">
        <AppLogo className="scale-150" />
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader>
            <CardTitle className="text-center font-headline text-2xl">
              Who are you?
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-32 flex-col gap-2 text-lg hover:bg-primary/20"
              onClick={() => handleProfileSelect("parent")}
            >
              <UserRound className="h-10 w-10" />
              <span>I'm a Parent</span>
            </Button>
            <Button
              variant="outline"
              className="h-32 flex-col gap-2 text-lg hover:bg-primary/20"
              onClick={() => handleProfileSelect("child")}
            >
              <Baby className="h-10 w-10" />
              <span>I'm a Child</span>
            </Button>
          </CardContent>
        </Card>
        <p className="text-center text-muted-foreground max-w-sm">
          Select a profile to start your journey with SafeNest, where safety and fun go hand in hand.
        </p>
      </div>
    </main>
  );
}

// Since page.tsx is a direct child of RootLayout, we can't wrap it in ProfileProvider here.
// Instead we'll create a new root layout for the app.
// For the landing page, we need to wrap it with the provider. We'll do this in a new root layout.
// Let's adjust layout.tsx to wrap children with ProfileProvider.