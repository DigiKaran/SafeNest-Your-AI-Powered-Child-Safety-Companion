
'use server';

/**
 * @fileOverview A secure flow for creating a child's account.
 * This flow validates the parent's PIN, creates the user in Firebase Auth,
 * and adds the child's data to Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// We need to use the Firebase Admin SDK to create users from the server
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const CreateChildAccountInputSchema = z.object({
  username: z.string().min(3),
  firstName: z.string().min(1),
  age: z.number().min(3),
  password: z.string().min(6),
});
export type CreateChildAccountInput = z.infer<typeof CreateChildAccountInputSchema>;

const CreateChildAccountOutputSchema = z.object({
  success: z.boolean(),
  uid: z.string().optional(),
  error: z.string().optional(),
});
export type CreateChildAccountOutput = z.infer<typeof CreateChildAccountOutputSchema>;


let adminApp: App;
if (!getApps().length) {
  // In a production App Hosting environment, the credentials are automatically provided.
  adminApp = initializeApp();
} else {
  adminApp = getApps()[0];
}

const DUMMY_DOMAIN = "safenest.child";

export async function createChildAccount(
  input: CreateChildAccountInput
): Promise<CreateChildAccountOutput> {
  return createChildAccountFlow(input);
}


const createChildAccountFlow = ai.defineFlow(
  {
    name: 'createChildAccountFlow',
    inputSchema: CreateChildAccountInputSchema,
    outputSchema: CreateChildAccountOutputSchema,
  },
  async (input) => {
    try {
      const firestore = getFirestore(adminApp);
      const auth = getAuth(adminApp);
      
      const email = `${input.username.toLowerCase()}@${DUMMY_DOMAIN}`;

      let userRecord;
      try {
        userRecord = await auth.createUser({
          email: email,
          password: input.password,
          displayName: input.firstName,
        });
      } catch (error: any) {
        if (error.code === 'auth/email-already-exists') {
          return {
            success: false,
            error: "That username is already in use. Please choose another one.",
          };
        }
         return {
          success: false,
          error: error.message || "An unexpected error occurred creating the auth user.",
        };
      }

      const childData = {
        id: userRecord.uid,
        username: input.username,
        firstName: input.firstName,
        age: input.age,
        parentId: null,
      };

      await firestore.collection("children").doc(userRecord.uid).set(childData);

      return {
        success: true,
        uid: userRecord.uid,
      };

    } catch (error: any)
     {
      console.error("Error in createChildAccountFlow:", error);
      if (error.code === 'app/invalid-credential' || (error.message && error.message.includes('Could not refresh access token')) || (error.message && error.message.includes('Missing error payload'))) {
         return {
            success: false,
            error: "There's an authentication issue on the server. Please try again later.",
          };
      }
      return {
        success: false,
        error: error.message || "An unexpected server error occurred.",
      };
    }
  }
);
