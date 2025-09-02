'use server';

import { generateMathQuestions, GenerateMathQuestionsOutput } from "@/ai/flows/generate-math-questions";
import { generateExplanation, ExplanationGenerationInput, ExplanationGenerationOutput } from "@/ai/flows/explanation-generation";
import { generateAdaptiveQuestion } from "@/ai/flows/adaptive-question-content";

export async function getQuizQuestionsAction(difficulty: 'easy' | 'medium' | 'hard', numQuestions: number): Promise<GenerateMathQuestionsOutput> {
  try {
    const result = await generateMathQuestions({ difficulty, numQuestions });
    return result;
  } catch (error) {
    console.error("Error generating quiz questions:", error);
    throw new Error("Failed to generate quiz questions.");
  }
}

export async function getExplanationAction(input: ExplanationGenerationInput): Promise<string> {
  try {
    const result = await generateExplanation(input);
    return result.explanation;
  } catch (error) {
    console.error("Error generating explanation:", error);
    throw new Error("Failed to generate explanation.");
  }
}

export async function getDailyChallengeQuestionsAction(): Promise<GenerateMathQuestionsOutput> {
    try {
        const questions = [];
        for (let i = 0; i < 5; i++) {
            // Generate tricky questions by using high user level
            const adaptiveQuestion = await generateAdaptiveQuestion({ userLevel: 9, topic: 'tricky math' });
            questions.push({
                question: adaptiveQuestion.question,
                // AI flow for adaptive questions doesn't provide options, so we make it fill-in-the-blank
                options: [],
                answer: adaptiveQuestion.answer,
                type: 'Fill-in-the-blank',
            });
        }
        return { questions };
    } catch (error) {
        console.error("Error generating daily challenge questions:", error);
        throw new Error("Failed to generate daily challenge questions.");
    }
}
