'use server';

/**
 * @fileOverview Generates explanations for correct answers in a math quiz.
 *
 * - generateExplanation - A function that generates the explanation for a given question and answer.
 * - ExplanationGenerationInput - The input type for the generateExplanation function.
 * - ExplanationGenerationOutput - The return type for the generateExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplanationGenerationInputSchema = z.object({
  question: z.string().describe('The math question.'),
  answer: z.string().describe('The correct answer to the question.'),
});
export type ExplanationGenerationInput = z.infer<typeof ExplanationGenerationInputSchema>;

const ExplanationGenerationOutputSchema = z.object({
  explanation: z.string().describe('The detailed explanation of the correct answer.'),
});
export type ExplanationGenerationOutput = z.infer<typeof ExplanationGenerationOutputSchema>;

export async function generateExplanation(input: ExplanationGenerationInput): Promise<ExplanationGenerationOutput> {
  return generateExplanationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explanationGenerationPrompt',
  input: {schema: ExplanationGenerationInputSchema},
  output: {schema: ExplanationGenerationOutputSchema},
  prompt: `You are an expert math tutor. Your task is to provide a clear, simple, and concise step-by-step explanation for the correct answer to a given math question. Break down the solution into easy-to-follow steps. Keep the explanation brief and to the point.

Question: {{{question}}}
Correct Answer: {{{answer}}}

Explanation:`,
});

const generateExplanationFlow = ai.defineFlow(
  {
    name: 'generateExplanationFlow',
    inputSchema: ExplanationGenerationInputSchema,
    outputSchema: ExplanationGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
