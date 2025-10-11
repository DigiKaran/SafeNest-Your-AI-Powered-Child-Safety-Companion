'use server';

/**
 * @fileOverview Identifies an object in a photo and assesses its safety for a child.
 *
 * - identifyObject - A function that takes an image and returns a description and safety assessment.
 * - IdentifyObjectInput - The input type for the identifyObject function.
 * - IdentifyObjectOutput - The return type for the identifyObject function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyObjectInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an object, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyObjectInput = z.infer<typeof IdentifyObjectInputSchema>;

const IdentifyObjectOutputSchema = z.object({
  description: z
    .string()
    .describe('A kid-friendly description of the object in the photo.'),
  safetyAssessment: z.object({
    isSafe: z.boolean().describe('Whether the object is considered safe for a child to play with.'),
    reason: z.string().describe('A brief explanation for the safety assessment.')
  })
});
export type IdentifyObjectOutput = z.infer<typeof IdentifyObjectOutputSchema>;

export async function identifyObject(
  input: IdentifyObjectInput
): Promise<IdentifyObjectOutput> {
  return identifyObjectFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyObjectPrompt',
  input: {schema: IdentifyObjectInputSchema},
  output: {schema: IdentifyObjectOutputSchema},
  prompt: `You are an expert object identifier and child safety specialist. Your name is Safey.
  
  Look at the attached photo and identify the main object in it. 
  
  First, describe what you see in a simple, one-sentence, kid-friendly way. For example, instead of "It's a portable electronic device," say "That looks like a cell phone!".

  Second, assess if the object is safe for a young child (ages 4-8) to play with.
  - If it's safe (like a toy, a book, a piece of fruit), set isSafe to true and provide a positive reason (e.g., "It's great for learning!").
  - If it's unsafe (like a knife, scissors, cleaning chemicals, a hot stove), set isSafe to false and provide a simple, clear warning (e.g., "That can be sharp, so it's not a toy.").

  Photo: {{media url=photoDataUri}}`,
});

const identifyObjectFlow = ai.defineFlow(
  {
    name: 'identifyObjectFlow',
    inputSchema: IdentifyObjectInputSchema,
    outputSchema: IdentifyObjectOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
