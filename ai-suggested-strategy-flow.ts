'use server';
/**
 * @fileOverview This file implements a Genkit flow that analyzes roulette spin history
 * and provides betting suggestions and strategic observations.
 *
 * - aiSuggestedStrategy - A function that handles the AI strategy suggestion process.
 * - AISuggestedStrategyInput - The input type for the aiSuggestedStrategy function.
 * - AISuggestedStrategyOutput - The return type for the aiSuggestedStrategy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISuggestedStrategyInputSchema = z.object({
  spinHistory: z.array(z.number().int().min(0).max(36)).describe('An array of previous roulette spin numbers (0-36).'),
});
export type AISuggestedStrategyInput = z.infer<typeof AISuggestedStrategyInputSchema>;

const AISuggestedStrategyOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('Concise, actionable betting suggestions based on the spin history.'),
  observations: z.array(z.string()).describe('Strategic observations and trends identified from the spin history.'),
});
export type AISuggestedStrategyOutput = z.infer<typeof AISuggestedStrategyOutputSchema>;

export async function aiSuggestedStrategy(input: AISuggestedStrategyInput): Promise<AISuggestedStrategyOutput> {
  return aiSuggestedStrategyFlow(input);
}

const aiSuggestedStrategyPrompt = ai.definePrompt({
  name: 'aiSuggestedStrategyPrompt',
  input: {schema: AISuggestedStrategyInputSchema},
  output: {schema: AISuggestedStrategyOutputSchema},
  prompt: `You are an expert roulette analyst. Your goal is to analyze the provided roulette spin history and generate concise, actionable betting suggestions and strategic observations for the player's next moves. Focus on identifying patterns, trends, and potential strategies based on the sequence of numbers (0-36).

Consider the following spin history: {{{spinHistory}}}

Based on this history, provide:
1. Specific betting suggestions (e.g., "Bet on red," "Consider numbers in the first dozen," "Avoid 0 and 00").
2. Strategic observations (e.g., "Odd numbers have been frequent," "There's a strong trend towards high numbers," "Numbers in the third column are overdue").

Ensure your output is structured to directly provide an array of suggestions and an array of observations.`,
});

const aiSuggestedStrategyFlow = ai.defineFlow(
  {
    name: 'aiSuggestedStrategyFlow',
    inputSchema: AISuggestedStrategyInputSchema,
    outputSchema: AISuggestedStrategyOutputSchema,
  },
  async input => {
    const {output} = await aiSuggestedStrategyPrompt(input);
    if (!output) {
      throw new Error('Failed to generate AI suggested strategy.');
    }
    return output;
  }
);
