'use server';
/**
 * @fileOverview A Genkit flow for generating concise and professional service log summaries for client updates.
 *
 * - generateServiceLogSummary - A function that handles the generation of service log summaries.
 * - GenerateServiceLogSummaryInput - The input type for the generateServiceLogSummary function.
 * - GenerateServiceLogSummaryOutput - The return type for the generateServiceLogSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateServiceLogSummaryInputSchema = z.object({
  projectName: z.string().describe('The name of the client project.'),
  clientName: z.string().describe('The name of the client.'),
  updateDetails: z.string().describe('Detailed description of the recent update or task completion.'),
});
export type GenerateServiceLogSummaryInput = z.infer<typeof GenerateServiceLogSummaryInputSchema>;

const GenerateServiceLogSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise and professional summary of the service log update.'),
});
export type GenerateServiceLogSummaryOutput = z.infer<typeof GenerateServiceLogSummaryOutputSchema>;

export async function generateServiceLogSummary(input: GenerateServiceLogSummaryInput): Promise<GenerateServiceLogSummaryOutput> {
  return generateServiceLogSummaryFlow(input);
}

const serviceLogSummaryPrompt = ai.definePrompt({
  name: 'serviceLogSummaryPrompt',
  input: { schema: GenerateServiceLogSummaryInputSchema },
  output: { schema: GenerateServiceLogSummaryOutputSchema },
  prompt: `You are a professional communication assistant for a high-end multi-disciplinary service business. Your task is to generate a concise and professional service log summary for a client update.

Project: {{{projectName}}}
Client: {{{clientName}}}
Details of recent update/task completion: {{{updateDetails}}}

Please generate a professional summary (maximum 2-3 sentences) suitable for a client in a service log. Focus on clarity, conciseness, and professionalism. The summary should be suitable for a high-end business communication.`,
});

const generateServiceLogSummaryFlow = ai.defineFlow(
  {
    name: 'generateServiceLogSummaryFlow',
    inputSchema: GenerateServiceLogSummaryInputSchema,
    outputSchema: GenerateServiceLogSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await serviceLogSummaryPrompt(input);
    return output!;
  }
);
