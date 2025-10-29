'use server';

/**
 * @fileOverview A flow that summarizes a learning resource from a URL.
 *
 * - summarizeLearningResource - A function that handles the summarization process.
 * - SummarizeLearningResourceInput - The input type for the summarizeLearningResource function.
 * - SummarizeLearningResourceOutput - The return type for the summarizeLearningResource function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SummarizeLearningResourceInputSchema = z.object({
  url: z.string().describe('The URL of the learning resource to summarize.'),
});
export type SummarizeLearningResourceInput = z.infer<typeof SummarizeLearningResourceInputSchema>;

const SummarizeLearningResourceOutputSchema = z.object({
  summary: z.string().describe('A short summary of the learning resource.'),
  progress: z.string().describe('A one-sentence summary of what was generated.'),
});
export type SummarizeLearningResourceOutput = z.infer<typeof SummarizeLearningResourceOutputSchema>;

export async function summarizeLearningResource(input: SummarizeLearningResourceInput): Promise<SummarizeLearningResourceOutput> {
  return summarizeLearningResourceFlow(input);
}

const summarizeLearningResourcePrompt = ai.definePrompt({
  name: 'summarizeLearningResourcePrompt',
  input: {schema: SummarizeLearningResourceInputSchema},
  output: {schema: SummarizeLearningResourceOutputSchema},
  prompt: `You are an expert summarizer of learning resources. Please provide a concise summary of the content from the provided web page.
  
Content: {{{contentFromUrl url=url}}}`,
});

const summarizeLearningResourceFlow = ai.defineFlow(
  {
    name: 'summarizeLearningResourceFlow',
    inputSchema: SummarizeLearningResourceInputSchema,
    outputSchema: SummarizeLearningResourceOutputSchema,
  },
  async input => {
    const {output} = await summarizeLearningResourcePrompt(input);
    return {
      ...output!,
      progress: 'The flow generated a short summary of the learning resource.',
    };
  }
);
