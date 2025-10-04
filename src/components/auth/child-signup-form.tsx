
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
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createChildAccount } from "@/ai/flows/create-child-account";
import { signInWithEmailAndPassword } from "firebase/auth";

const DUMMY_DOMAIN = "safenest.child";
const DUMMY_PASSWORD = "dummyPassword123";

const formSchema = z.object({
    username: z.string().min(3, { message: "Username must be at least 3 characters." }),
    firstName: z.string().min(1, { message: "First name is required." }),
    age: z.coerce.number().min(3, {message: "Must be at least 3 years old."}),
    pin: z.string().length(4, { message: "PIN must be 4 digits." }),
});

export function ChildSignupForm() {
  const { toast } = useToast();
  const auth = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        username: "",
        firstName: "",
        age: "" as any,
        pin: ""
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
        const result = await createChildAccount(values);

        if (!result.success) {
            toast({
                title: "Signup Failed",
                description: result.error,
                variant: "destructive",
            });
            setLoading(false);
            return;
        }
        
        // After successful creation via flow, log the user in
        const email = `${values.username.toLowerCase()}@${DUMMY_DOMAIN}`;
        await signInWithEmailAndPassword(auth, email, DUMMY_PASSWORD);

        toast({ title: "Welcome to SafeNest!", description: "Your account is ready." });
        // Redirect is handled by the signup page's useEffect

    } catch (error: any) {
      console.error("Child signup failed:", error);
      toast({
          title: "Signup Failed",
          description: "An unexpected error occurred. Please try again later.",
          variant: "destructive",
      });
    } finally {
        setLoading(false);
    }
  }

  return (
    <>
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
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
         <FormField
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>First Name</FormLabel>
              <FormControl>
                <Input placeholder="Alex" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="age"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Age</FormLabel>
              <FormControl>
                <Input type="number" placeholder="8" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="pin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent's 4-Digit PIN</FormLabel>
              <FormControl>
                <Input type="number" placeholder="••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
        </Button>
      </form>
    </Form>
     <div className="mt-4 text-center text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </div>
    </>
  );
}
