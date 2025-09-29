'use server';

/**
 * @fileOverview A notice categorizer AI agent.
 *
 * - categorizeNotice - A function that categorizes notices based on title and description.
 * - CategorizeNoticeInput - The input type for the categorizeNotice function.
 * - CategorizeNoticeOutput - The return type for the categorizeNotice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeNoticeInputSchema = z.object({
  title: z.string().describe('The title of the notice.'),
  description: z.string().describe('The description of the notice.'),
});
export type CategorizeNoticeInput = z.infer<typeof CategorizeNoticeInputSchema>;

const CategorizeNoticeOutputSchema = z.object({
  category: z
    .enum(['Academic', 'Exams', 'Events', 'Placement'])
    .describe('The predicted category of the notice.'),
});
export type CategorizeNoticeOutput = z.infer<typeof CategorizeNoticeOutputSchema>;

export async function categorizeNotice(input: CategorizeNoticeInput): Promise<CategorizeNoticeOutput> {
  return categorizeNoticeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeNoticePrompt',
  input: {schema: CategorizeNoticeInputSchema},
  output: {schema: CategorizeNoticeOutputSchema},
  prompt: `You are an AI assistant that helps categorize college notices.
  Given the title and description of a notice, your job is to determine which category it belongs to.
  The possible categories are: Academic, Exams, Events, Placement.

  Title: {{{title}}}
  Description: {{{description}}}

  Please select one category that best fits the notice.
  Return the category as a single word.`,
});

const categorizeNoticeFlow = ai.defineFlow(
  {
    name: 'categorizeNoticeFlow',
    inputSchema: CategorizeNoticeInputSchema,
    outputSchema: CategorizeNoticeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
