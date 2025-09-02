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
  prompt: `You are a math quiz question generator.  You will generate multiple choice questions of the specified difficulty.

Difficulty: {{{difficulty}}}
Number of Questions: {{{numQuestions}}}

Your output should be a JSON array of questions, each with a question, options, answer, and type (MCQ, True/False, Fill-in-the-blank).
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
