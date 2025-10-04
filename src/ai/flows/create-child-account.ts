
'use server';

/**
 * @fileOverview A secure flow for creating a child's account.
 * This flow is now simplified to only check for username uniqueness before client-side creation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const CreateChildAccountInputSchema = z.object({
  username: z.string().min(3),
});
export type CreateChildAccountInput = z.infer<typeof CreateChildAccountInputSchema>;

const CreateChildAccountOutputSchema = z.object({
  isUnique: z.boolean(),
  error: z.string().optional(),
});
export type CreateChildAccountOutput = z.infer<typeof CreateChildAccountOutputSchema>;


let adminApp: App;
if (!getApps().length) {
  // In a production App Hosting environment, the credentials are automatically provided.
  try {
    adminApp = initializeApp();
  } catch (e) {
    console.error("Firebase Admin initialization failed:", e);
    // In a local dev environment, this might fail if credentials aren't set up.
    // The flow will gracefully fail below if adminApp is not available.
  }
} else {
  adminApp = getApps()[0];
}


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
    if (!adminApp) {
        return {
            isUnique: false,
            error: "Server configuration error. Unable to validate username.",
        }
    }
    try {
      const firestore = getFirestore(adminApp);
      
      const childrenRef = firestore.collection('children');
      const q = childrenRef.where('username', '==', input.username);
      const snapshot = await q.get();

      if (!snapshot.empty) {
        return {
          isUnique: false,
          error: "That username is already in use. Please choose another one.",
        };
      }

      return {
        isUnique: true,
      };

    } catch (error: any)
     {
      console.error("Error in createChildAccountFlow:", error);
      return {
        isUnique: false,
        error: error.message || "An unexpected server error occurred while checking the username.",
      };
    }
  }
);
