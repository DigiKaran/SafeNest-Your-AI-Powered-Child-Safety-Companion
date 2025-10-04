'use server';

/**
 * @fileOverview Filters unsafe content using AI moderation.
 *
 * - filterUnsafeContent - A function that filters content for safety.
 * - FilterUnsafeContentInput - The input type for the filterUnsafeContent function.
 * - FilterUnsafeContentOutput - The return type for the filterUnsafeContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilterUnsafeContentInputSchema = z.object({
  content: z.string().describe('The content to be checked for safety.'),
  contentType: z
    .enum(['video', 'story'])
    .describe('The type of content being checked.'),
  ageGroup: z
    .enum(['3-6', '7-12', '13+'])
    .describe('The age group the content is intended for.'),
});
export type FilterUnsafeContentInput = z.infer<typeof FilterUnsafeContentInputSchema>;

const FilterUnsafeContentOutputSchema = z.object({
  isSafe: z
    .boolean()
    .describe('Whether the content is safe for the specified age group.'),
  reason: z
    .string()
    .optional()
    .describe('The reason the content is considered unsafe, if applicable.'),
});
export type FilterUnsafeContentOutput = z.infer<typeof FilterUnsafeContentOutputSchema>;

export async function filterUnsafeContent(
  input: FilterUnsafeContentInput
): Promise<FilterUnsafeContentOutput> {
  return filterUnsafeContentFlow(input);
}

const filterUnsafeContentPrompt = ai.definePrompt({
  name: 'filterUnsafeContentPrompt',
  input: {schema: FilterUnsafeContentInputSchema},
  output: {schema: FilterUnsafeContentOutputSchema},
  prompt: `You are an AI content moderation expert for a children's app.
  Your job is to determine if the provided content is safe and appropriate for the specified age group.

  Content Type: {{{contentType}}}
  Age Group: {{{ageGroup}}}
  Content: {{{content}}}

  Respond with a JSON object. The isSafe field should be true if the content is safe and appropriate, and false otherwise.
  If isSafe is false, provide a detailed reason in the reason field.

  Consider the following factors when determining safety:
  - Violence
  - Adult themes
  - Inappropriate language
  - Harmful behavior
  - Misleading information`,
});

const filterUnsafeContentFlow = ai.defineFlow(
  {
    name: 'filterUnsafeContentFlow',
    inputSchema: FilterUnsafeContentInputSchema,
    outputSchema: FilterUnsafeContentOutputSchema,
  },
  async input => {
    const {output} = await filterUnsafeContentPrompt(input);
    return output!;
  }
);
