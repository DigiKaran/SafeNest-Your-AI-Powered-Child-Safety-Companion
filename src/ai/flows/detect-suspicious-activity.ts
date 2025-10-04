'use server';

/**
 * @fileOverview This file contains the Genkit flow for detecting suspicious online activity.
 *
 * - detectSuspiciousActivity - A function that takes online activity data and returns a safety alert if suspicious activity is detected.
 * - DetectSuspiciousActivityInput - The input type for the detectSuspiciousActivity function.
 * - DetectSuspiciousActivityOutput - The return type for the detectSuspiciousActivity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectSuspiciousActivityInputSchema = z.object({
  activityData: z.string().describe('A log of the child\'s online activity, including websites visited, apps used, and content watched.'),
});
export type DetectSuspiciousActivityInput = z.infer<typeof DetectSuspiciousActivityInputSchema>;

const DetectSuspiciousActivityOutputSchema = z.object({
  isSuspicious: z.boolean().describe('Whether or not the online activity is considered suspicious.'),
  alertMessage: z.string().describe('A message describing the suspicious activity, if any.'),
});
export type DetectSuspiciousActivityOutput = z.infer<typeof DetectSuspiciousActivityOutputSchema>;

export async function detectSuspiciousActivity(input: DetectSuspiciousActivityInput): Promise<DetectSuspiciousActivityOutput> {
  return detectSuspiciousActivityFlow(input);
}

const detectSuspiciousActivityPrompt = ai.definePrompt({
  name: 'detectSuspiciousActivityPrompt',
  input: {schema: DetectSuspiciousActivityInputSchema},
  output: {schema: DetectSuspiciousActivityOutputSchema},
  prompt: `You are an AI safety expert specializing in detecting suspicious online activity for children.

You will analyze the child's online activity data and determine if there is any potentially harmful or inappropriate content or behavior.

Based on your analysis, you will set the isSuspicious output field to true or false. If isSuspicious is true, you will also generate a detailed alertMessage explaining the suspicious activity.

Activity Data: {{{activityData}}}`,
});

const detectSuspiciousActivityFlow = ai.defineFlow(
  {
    name: 'detectSuspiciousActivityFlow',
    inputSchema: DetectSuspiciousActivityInputSchema,
    outputSchema: DetectSuspiciousActivityOutputSchema,
  },
  async input => {
    const {output} = await detectSuspiciousActivityPrompt(input);
    return output!;
  }
);
