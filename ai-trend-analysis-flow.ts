'use server';
/**
 * @fileOverview This file implements a Genkit flow for analyzing historical roulette spin data to identify non-linear trends and provide betting strategy insights.
 *
 * - aiTrendAnalysis - A function that handles the AI trend analysis process.
 * - AITrendAnalysisInput - The input type for the aiTrendAnalysis function.
 * - AITrendAnalysisOutput - The return type for the aiTrendAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AITrendAnalysisInputSchema = z.object({
  spinHistory: z
    .array(z.number().int().min(0).max(36))
    .describe(
      'An array of historical roulette spin results (numbers from 0 to 36).' + "Example: [32, 15, 19, 4, 21, 2]"
    ),
});
export type AITrendAnalysisInput = z.infer<typeof AITrendAnalysisInputSchema>;

const AITrendAnalysisOutputSchema = z.object({
  summary: z.string().describe('A general summary of the identified trends and patterns in the spin history.'),
  identifiedPatterns: z
    .array(z.string())
    .describe('A list of specific non-linear trends or perceived patterns identified in the spin history.'),
  bettingStrategyInsights: z
    .array(z.string())
    .describe('Insights derived from the analysis that can inform betting strategy.'),
  gameDynamicsObservations: z
    .array(z.string())
    .describe('Observations about the game dynamics based on the spin history.'),
});
export type AITrendAnalysisOutput = z.infer<typeof AITrendAnalysisOutputSchema>;

export async function aiTrendAnalysis(input: AITrendAnalysisInput): Promise<AITrendAnalysisOutput> {
  return aiTrendAnalysisFlow(input);
}

const aiTrendAnalysisPrompt = ai.definePrompt({
  name: 'aiTrendAnalysisPrompt',
  input: {schema: AITrendAnalysisInputSchema},
  output: {schema: AITrendAnalysisOutputSchema},
  prompt: `You are an expert roulette analyst specializing in identifying subtle, non-linear trends and perceived patterns in historical spin data.
Your goal is to provide a player with a deeper understanding of the game dynamics and inform their betting strategy based on the provided history.

Analyze the following roulette spin history. Identify any non-obvious patterns, psychological aspects players might perceive, and how these could influence betting decisions.

Based on your analysis, provide:
1.  **Summary**: A general overview of your findings regarding trends and patterns.
2.  **Identified Patterns**: A list of specific non-linear trends or perceived patterns you've noticed (e.g., repeating sequences, number groups appearing together, streaks that defy pure randomness).
3.  **Betting Strategy Insights**: Actionable insights derived from the analysis that could inform a player's betting strategy (e.g., when to increase/decrease bets, types of bets to consider, psychological traps to avoid).
4.  **Game Dynamics Observations**: Any observations about the overall game dynamics or the 'feel' of the game based on this particular sequence of spins.

Spin History: {{{spinHistory}}}`,
});

const aiTrendAnalysisFlow = ai.defineFlow(
  {
    name: 'aiTrendAnalysisFlow',
    inputSchema: AITrendAnalysisInputSchema,
    outputSchema: AITrendAnalysisOutputSchema,
  },
  async input => {
    const {output} = await aiTrendAnalysisPrompt(input);
    return output!;
  }
);
