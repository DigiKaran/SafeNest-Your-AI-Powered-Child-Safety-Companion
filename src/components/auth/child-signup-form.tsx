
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
import { useAuth, useFirestore } from "@/firebase";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { createChildAccount } from "@/ai/flows/create-child-account";


const DUMMY_DOMAIN = "safenest.child";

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
  const firestore = useFirestore();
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
        // 1. Check for unique username using the simplified Genkit flow
        const uniqueCheck = await createChildAccount({ username: values.username });

        if (!uniqueCheck.isUnique) {
            toast({
                title: "Signup Failed",
                description: uniqueCheck.error || "That username is already taken. Please choose another one.",
                variant: "destructive",
            });
            form.setError("username", {
                type: "manual",
                message: "That username is already taken.",
            });
            setLoading(false);
            return;
        }

        // 2. Create user in Auth (client-side)
        const email = `${values.username.toLowerCase()}@${DUMMY_DOMAIN}`;
        const userCredential = await createUserWithEmailAndPassword(auth, email, values.password);
        const user = userCredential.user;

        // 3. Create child document in Firestore (client-side)
        const childData = {
            id: user.uid,
            username: values.username,
            firstName: values.firstName,
            age: values.age,
            parentId: null, // Starts unlinked
        };
        const childDocRef = doc(firestore, "children", user.uid);
        await setDoc(childDocRef, childData, { merge: false });

        toast({ title: "Welcome to SafeNest!", description: "Your account is ready." });
        // The page's useEffect will handle the redirect on successful auth state change

    } catch (error: any) {
      console.error("Child signup failed:", error);
      if (error.code === 'auth/weak-password') {
         toast({
            title: "Signup Failed",
            description: "Your password is too weak. Please choose a stronger password.",
            variant: "destructive",
        });
      } else if (error.message?.includes('UNKNOWN')) {
         toast({
            title: "Signup Failed",
            description: "There was a server problem creating your account. Please try again later.",
            variant: "destructive",
        });
      } else {
        toast({
            title: "Signup Failed",
            description: error.message || "An unexpected error occurred. Please try again later.",
            variant: "destructive",
        });
      }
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
