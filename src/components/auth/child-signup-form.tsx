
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
import { useAuth, getFunctions, httpsCallable, signInWithCustomToken } from "@/firebase";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { CreateChildAccountInput } from "@/ai/flows/create-child-account";

const formSchema = z.object({
    username: z.string().min(3, { message: "Username must be at least 3 characters." }),
    firstName: z.string().min(1, { message: "First name is required." }),
    age: z.coerce.number().min(3, {message: "Must be at least 3 years old."}),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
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
        password: "",
        confirmPassword: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
        const functions = getFunctions();
        const createChildAccountFunction = httpsCallable<CreateChildAccountInput, { token?: string; error?: string }>(functions, 'createChildAccount');
        
        const result = await createChildAccountFunction({
            username: values.username,
            firstName: values.firstName,
            age: values.age,
            password: values.password,
        });

        const { token, error } = result.data;

        if (error || !token) {
            toast({
                title: "Signup Failed",
                description: error || "An unexpected error occurred.",
                variant: "destructive",
            });
            if (error?.includes("username")) {
                form.setError("username", { type: "manual", message: error });
            }
            setLoading(false);
            return;
        }

        // Sign in with the custom token
        await signInWithCustomToken(auth, token);
        
        toast({ title: "Welcome to SafeNest!", description: "Your account is ready." });
        // The page's useEffect will handle the redirect on successful auth state change

    } catch (error: any) {
      console.error("Child signup failed:", error);
      let description = "An unexpected server error occurred. Please try again later.";
      if (error.code === 'functions/unavailable') {
        description = "The server is currently unavailable. Please try again in a few moments.";
      } else if (error.message) {
        description = error.message;
      }
      toast({
          title: "Signup Failed",
          description,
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
                <Input type="number" placeholder="8" {...field} onChange={e => field.onChange(e.target.valueAsNumber || '')} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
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
