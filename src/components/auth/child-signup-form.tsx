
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
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, doc, getDocs, query, where } from "firebase/firestore";
import { useState } from "react";
import { Loader2 } from "lucide-react";

// NOTE: Firebase Auth doesn't support username-only login out of the box.
// We'll create an email from the username and use a dummy password.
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
  const firestore = useFirestore();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        username: "",
        firstName: "",
        age: "",
        pin: ""
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
        // 1. Find parent with the given PIN
        const parentsRef = collection(firestore, "parents");
        const q = query(parentsRef, where("childPin", "==", values.pin));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            toast({
                title: "Invalid PIN",
                description: "Could not find a parent with that PIN. Please check and try again.",
                variant: "destructive",
            });
            setLoading(false);
            return;
        }

        const parentDoc = querySnapshot.docs[0];
        const parentId = parentDoc.id;

        // 2. Create child auth user
        const email = `${values.username.toLowerCase()}@${DUMMY_DOMAIN}`;
        const userCredential = await createUserWithEmailAndPassword(auth, email, DUMMY_PASSWORD);
        const user = userCredential.user;

        // 3. Create child document in Firestore
        const childData = {
            id: user.uid,
            username: values.username,
            firstName: values.firstName,
            age: values.age,
            parentId: parentId,
        };

        const childDocRef = doc(firestore, "children", user.uid);
        setDocumentNonBlocking(childDocRef, childData, { merge: false });
        
        toast({ title: "Welcome to SafeNest!", description: "Your account is ready." });
        // Redirect is handled by the signup page's useEffect

    } catch (error: any) {
      console.error("Child signup failed:", error);
       if (error.code === 'auth/email-already-in-use') {
         toast({
            title: "Username Taken",
            description: "That username is already in use. Please choose another one.",
            variant: "destructive",
        });
      } else {
        toast({
            title: "Signup Failed",
            description: "An unexpected error occurred. Please try again later.",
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
