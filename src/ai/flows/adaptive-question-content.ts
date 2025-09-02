'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating math questions dynamically and categorizing difficulty based on user progress.
 *
 * - generateAdaptiveQuestion - A function that generates math questions with difficulty adjusted to user performance.
 * - AdaptiveQuestionInput - The input type for the generateAdaptiveQuestion function.
 * - AdaptiveQuestionOutput - The return type for the generateAdaptiveQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdaptiveQuestionInputSchema = z.object({
  userLevel: z
    .number()
    .describe(
      'The current level of the user. This dictates the difficulty of the question generated.'
    ),
  topic: z
    .string()
    .describe(
      'The topic of the question to generate, such as algebra, calculus, or arithmetic.'
    ),
});
export type AdaptiveQuestionInput = z.infer<typeof AdaptiveQuestionInputSchema>;

const AdaptiveQuestionOutputSchema = z.object({
  question: z.string().describe('The generated math question.'),
  answer: z.string().describe('The answer to the generated math question.'),
  difficulty: z
    .enum(['easy', 'medium', 'hard'])
    .describe('The difficulty level of the generated question.'),
});
export type AdaptiveQuestionOutput = z.infer<typeof AdaptiveQuestionOutputSchema>;

export async function generateAdaptiveQuestion(
  input: AdaptiveQuestionInput
): Promise<AdaptiveQuestionOutput> {
  return adaptiveQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adaptiveQuestionPrompt',
  input: {schema: AdaptiveQuestionInputSchema},
  output: {schema: AdaptiveQuestionOutputSchema},
  prompt: `You are an AI that generates math questions based on the user's level and topic.

User Level: {{{userLevel}}}
Topic: {{{topic}}}

Difficulty should be adjusted based on the user level. The level ranges from 1 to 10. Levels 1-3 are easy, 4-7 are medium, and 8-10 are hard.

Generate a question appropriate for this level and topic, along with its answer. Also, categorize the difficulty level as easy, medium, or hard.

Question: {{question}}
Answer: {{answer}}
Difficulty: {{difficulty}}`,
});

const adaptiveQuestionFlow = ai.defineFlow(
  {
    name: 'adaptiveQuestionFlow',
    inputSchema: AdaptiveQuestionInputSchema,
    outputSchema: AdaptiveQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
