
'use server';

/**
 * @fileOverview A secure flow for creating a child's account.
 * This flow is now simplified to only check for username uniqueness before client-side creation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { initializeApp, getApps, App, AppOptions } from 'firebase-admin/app';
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
// This check prevents re-initializing the app in hot-reload scenarios.
if (!getApps().length) {
  try {
    // In a production App Hosting environment, the credentials are automatically provided.
    // In a local dev environment, this will fail if GOOGLE_APPLICATION_CREDENTIALS is not set.
    adminApp = initializeApp();
  } catch (e) {
    console.error("Firebase Admin initialization failed. This is expected in local dev without credentials.", e);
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
    // Gracefully handle cases where the Admin SDK could not be initialized.
    if (!adminApp) {
        console.error("createChildAccountFlow: Firebase Admin App is not available.");
        return {
            isUnique: false,
            error: "Server configuration error. Unable to validate username.",
        }
    }

    try {
      const firestore = getFirestore(adminApp);
      
      // Query the 'children' collection to see if a document with the same username already exists.
      const childrenRef = firestore.collection('children');
      const q = childrenRef.where('username', '==', input.username).limit(1);
      const snapshot = await q.get();

      if (!snapshot.empty) {
        // A document with this username already exists.
        return {
          isUnique: false,
          error: "That username is already in use. Please choose another one.",
        };
      }

      // No document with this username was found.
      return {
        isUnique: true,
      };

    } catch (error: any)
     {
      console.error("Error in createChildAccountFlow:", error);
      // This will catch issues like permission problems with the service account itself.
      return {
        isUnique: false,
        error: error.message || "An unexpected server error occurred while checking the username.",
      };
    }
  }
);
