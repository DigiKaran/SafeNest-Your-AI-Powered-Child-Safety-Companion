
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, App } from 'firebase-admin/app';


// Ensure Firebase Admin is initialized
let adminApp: App;
if (!getApps().length) {
  adminApp = initializeApp();
} else {
  adminApp = getApps()[0];
}

const DUMMY_DOMAIN = "safenest.child";

// Define input schema from the client
const CreateChildAccountInputSchema = z.object({
  username: z.string().min(3),
  firstName: z.string().min(1),
  age: z.number().min(3),
  password: z.string().min(6),
});
export type CreateChildAccountInput = z.infer<typeof CreateChildAccountInputSchema>;

// Define output schema for the flow
const CreateChildAccountOutputSchema = z.object({
  token: z.string().optional(),
  error: z.string().optional(),
});
export type CreateChildAccountOutput = z.infer<typeof CreateChildAccountOutputSchema>;

// This function is what the client will call.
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
    const firestore = getFirestore(adminApp);
    const auth = getAuth(adminApp);
    const email = `${input.username.toLowerCase()}@${DUMMY_DOMAIN}`;

    try {
        // 1. Check for username uniqueness
        const childrenRef = firestore.collection('children');
        const usernameQuery = childrenRef.where('username', '==', input.username);
        const usernameSnapshot = await usernameQuery.get();
        if (!usernameSnapshot.empty) {
            return { error: 'That username is already taken. Please choose another one.' };
        }

        // 2. Create the user in Firebase Auth
        const userRecord = await auth.createUser({
            email: email,
            password: input.password,
            displayName: input.firstName,
        });

        // 3. Create the child document in Firestore
        const childData = {
            id: userRecord.uid,
            username: input.username,
            firstName: input.firstName,
            age: input.age,
            parentId: null, // Starts unlinked
        };
        await firestore.collection('children').doc(userRecord.uid).set(childData);

        // 4. Create a custom token for client-side sign-in
        const customToken = await auth.createCustomToken(userRecord.uid);
        
        return { token: customToken };

    } catch (error: any) {
        console.error("Error in createChildAccountFlow:", error);

        // Provide a more specific error message if available
        if (error.code === 'auth/email-already-exists') {
             return { error: 'This username is already associated with an account.' };
        }
        
        return { error: error.message || 'An unexpected server error occurred.' };
    }
  }
);
