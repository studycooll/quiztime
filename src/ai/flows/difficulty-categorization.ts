'use server';

/**
 * @fileOverview Categorizes math questions by difficulty (Easy, Medium, Hard).
 *
 * - categorizeDifficulty - A function that categorizes the difficulty of a math question.
 * - CategorizeDifficultyInput - The input type for the categorizeDifficulty function.
 * - CategorizeDifficultyOutput - The return type for the categorizeDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeDifficultyInputSchema = z.object({
  question: z.string().describe('The math question to categorize.'),
});
export type CategorizeDifficultyInput = z.infer<typeof CategorizeDifficultyInputSchema>;

const CategorizeDifficultyOutputSchema = z.object({
  difficulty: z
    .enum(['Easy', 'Medium', 'Hard'])
    .describe('The difficulty level of the math question.'),
});
export type CategorizeDifficultyOutput = z.infer<typeof CategorizeDifficultyOutputSchema>;

export async function categorizeDifficulty(
  input: CategorizeDifficultyInput
): Promise<CategorizeDifficultyOutput> {
  return categorizeDifficultyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeDifficultyPrompt',
  input: {schema: CategorizeDifficultyInputSchema},
  output: {schema: CategorizeDifficultyOutputSchema},
  prompt: `You are an expert math quiz question difficulty categorizer.

  Given the following math question, determine its difficulty level (Easy, Medium, or Hard).

  Question: {{{question}}}

  Difficulty:`,
});

const categorizeDifficultyFlow = ai.defineFlow(
  {
    name: 'categorizeDifficultyFlow',
    inputSchema: CategorizeDifficultyInputSchema,
    outputSchema: CategorizeDifficultyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
