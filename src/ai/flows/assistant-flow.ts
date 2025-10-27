'use server';

/**
 * @fileOverview A conversational AI assistant for the LinkLearn app.
 *
 * - chatWithAssistant - A function that handles the chat conversation.
 * - ChatWithAssistantInput - The input type for the chatWithAssistant function.
 * - ChatWithAssistantOutput - The return type for the chatWithAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { saveChatMessage } from '@/lib/db';

const ChatWithAssistantInputSchema = z.object({
  history: z
    .array(z.any())
    .describe('The chat history between the user and the assistant.'),
  userId: z.string().describe('The ID of the user.'),
});
export type ChatWithAssistantInput = z.infer<typeof ChatWithAssistantInputSchema>;

const ChatWithAssistantOutputSchema = z.object({
  message: z.string().describe("The assistant's response."),
});
export type ChatWithAssistantOutput = z.infer<typeof ChatWithAssistantOutputSchema>;

export async function chatWithAssistant(
  input: ChatWithAssistantInput
): Promise<ChatWithAssistantOutput> {
  return assistantFlow(input);
}

const assistantFlow = ai.defineFlow(
  {
    name: 'assistantFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async ({ history, userId }) => {
    const { firestore } = initializeFirebase();
    const systemPrompt = `You are a helpful AI assistant for the LinkLearn application. Your goal is to help users discover, organize, and learn from online resources.

You can chat with the user, answer their questions, and help them find new learning materials.

When a user asks for a link or a resource, be ready to provide helpful suggestions. If you provide a URL, always use the markdown format for links, like [Title](URL).
`;

    // The history from the client includes the latest user message.
    // We need to extract it to use as the prompt, and the rest becomes the history for the model.
    const lastUserMessage = history.pop();
    const lastUserMessageContent = lastUserMessage?.parts[0]?.text || '';
    
    // Save user message to Firestore
    if (lastUserMessageContent) {
        await saveChatMessage(firestore, userId, { role: 'user', content: lastUserMessageContent });
    }

    const response = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      system: systemPrompt,
      prompt: lastUserMessageContent,
      history, // Pass the rest of the history
    });

    const message = response.text;
    
    // Save model response to Firestore
    if (message) {
        await saveChatMessage(firestore, userId, { role: 'model', content: message });
    }

    return { message: message || '' };
  }
);
