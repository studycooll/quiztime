import { config } from 'dotenv';
config();

import '@/ai/flows/generate-math-questions.ts';
import '@/ai/flows/explanation-generation.ts';
import '@/ai/flows/difficulty-categorization.ts';
import '@/ai/flows/adaptive-question-content.ts';