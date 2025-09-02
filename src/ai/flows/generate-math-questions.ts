'use server';

/**
 * @fileOverview Generates math questions of varying difficulty for the quiz game.
 *
 * - generateMathQuestions - A function that generates math questions based on difficulty.
 * - GenerateMathQuestionsInput - The input type for the generateMathQuestions function.
 * - GenerateMathQuestionsOutput - The return type for the generateMathQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMathQuestionsInputSchema = z.object({
  difficulty: z
    .enum(['easy', 'medium', 'hard'])
    .describe('The difficulty level of the math questions.'),
  numQuestions: z
    .number()
    .default(1)
    .describe('The number of questions to generate.'),
});
export type GenerateMathQuestionsInput = z.infer<typeof GenerateMathQuestionsInputSchema>;

const GenerateMathQuestionsOutputSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().describe('The math question.'),
      options: z.array(z.string()).describe('The multiple-choice options.'),
      answer: z.string().describe('The correct answer.'),
      type: z
        .enum(['MCQ', 'True/False', 'Fill-in-the-blank'])
        .describe('The type of question.'),
    })
  ),
});
export type GenerateMathQuestionsOutput = z.infer<typeof GenerateMathQuestionsOutputSchema>;

export async function generateMathQuestions(input: GenerateMathQuestionsInput): Promise<GenerateMathQuestionsOutput> {
  return generateMathQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMathQuestionsPrompt',
  input: {schema: GenerateMathQuestionsInputSchema},
  output: {schema: GenerateMathQuestionsOutputSchema},
  prompt: `You are a math quiz question generator. Your goal is to create questions that are primarily numerical and straightforward, avoiding complex word problems, especially for easier levels.

Difficulty: {{{difficulty}}}
Number of Questions: {{{numQuestions}}}

- For 'easy' difficulty, generate basic arithmetic questions (e.g., "15 + 27", "5 * 8").
- For 'medium' difficulty, introduce slightly more complex operations but keep them as direct numerical problems (e.g., "(12 * 5) - 10").
- For 'hard' difficulty, you can create more challenging multi-step numerical problems, but they should still be primarily calculation-based.

Your output should be a JSON array of questions, each with a question, options, answer, and type (MCQ, True/False, or Fill-in-the-blank).
`,
});

const generateMathQuestionsFlow = ai.defineFlow(
  {
    name: 'generateMathQuestionsFlow',
    inputSchema: GenerateMathQuestionsInputSchema,
    outputSchema: GenerateMathQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
