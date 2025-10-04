
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { Loader2 } from "lucide-react";

// NOTE: Firebase Auth doesn't support username-only login out of the box.
// We'll create an email from the username and use a dummy password.
// This is a simplification for this app. A real app might use a more complex auth system.
const DUMMY_DOMAIN = "safenest.child";
const DUMMY_PASSWORD = "dummyPassword123";

const formSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters." }),
});

export function ChildLoginForm() {
  const { toast } = useToast();
  const auth = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const email = `${values.username.toLowerCase()}@${DUMMY_DOMAIN}`;

    try {
      await signInWithEmailAndPassword(auth, email, DUMMY_PASSWORD);
      toast({ title: "Welcome back!" });
      // Redirect is handled by the login page's useEffect
    } catch (error: any) {
      console.error("Child login failed:", error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        toast({
            title: "Login Failed",
            description: "We couldn't find an account with that username. Please check and try again.",
            variant: "destructive",
        });
      } else {
        toast({
          title: "Login Failed",
          description: "An unexpected error occurred. Please try again later.",
          variant: "destructive",
        });
      }
    } finally {
        setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="your-username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Let's Play!
        </Button>
      </form>
      <div className="mt-4 text-center text-sm">
        First time here?{" "}
        <Link href="/signup/child" className="underline">
          Create an account
        </Link>
      </div>
    </Form>
  );
}
