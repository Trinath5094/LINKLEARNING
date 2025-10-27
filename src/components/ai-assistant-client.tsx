'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Sparkles, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Form, FormControl, FormField, FormItem } from './ui/form';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { chatWithAssistant } from '@/ai/flows/assistant-flow';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';
import ReactMarkdown from 'react-markdown';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { ChatMessage } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { saveChatMessage } from '@/lib/db';

const formSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty.'),
});

interface Message {
  role: 'user' | 'model';
  content: string;
  createdAt?: any;
}

interface AiAssistantClientProps {
  userId: string;
}

export default function AiAssistantClient({ userId }: AiAssistantClientProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  const chatHistoryQuery = useMemoFirebase(() => {
    if (!userId || !firestore) return null;
    return query(
      collection(firestore, 'users', userId, 'chatHistory'),
      orderBy('createdAt', 'asc')
    );
  }, [userId, firestore]);

  const { data: initialHistory, isLoading: historyLoading } = useCollection<ChatMessage>(chatHistoryQuery);

  useEffect(() => {
    if (initialHistory) {
      const formattedHistory = initialHistory.map(msg => ({
        role: msg.role,
        content: msg.content,
        createdAt: msg.createdAt,
      }));
      setMessages(formattedHistory);
    }
  }, [initialHistory]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    setIsThinking(true);
    const userMessageContent = values.message;
    
    // Optimistically update UI with user message
    const userMessageForUI: Message = { role: 'user', content: userMessageContent, createdAt: new Date() };
    const newMessages = [...messages, userMessageForUI];
    setMessages(newMessages);
    form.reset();
    
    // Save user message to Firestore
    await saveChatMessage(firestore, userId, { role: 'user', content: userMessageContent });

    try {
      const historyForApi = newMessages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      }));

      const result = await chatWithAssistant({ history: historyForApi, userId });
      
      if (result.message) {
        // Save model response to Firestore
        await saveChatMessage(firestore, userId, { role: 'model', content: result.message });
      } else {
         const errorMessage: Message = {
            role: 'model',
            content: "Sorry, I couldn't generate a response. Please try again.",
        };
        setMessages([...newMessages, errorMessage]);
      }
      // The real-time listener will pick up the new messages from firestore, including the one from the model
      
    } catch (error)
    {
      console.error('AI assistant error:', error);
      const errorMessage: Message = {
        role: 'model',
        content: "Sorry, I'm having trouble connecting right now. Please try again later.",
      };
      // We don't save this error message to history.
      setMessages([...newMessages, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <Card className="flex flex-1 flex-col">
        <CardHeader className="border-b">
          <CardTitle className="font-headline flex items-center gap-2">
            <Sparkles className="text-accent" /> AI Assistant
          </CardTitle>
          <CardDescription>
            Your smart partner for discovering new learning resources.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col p-0">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-4">
              {historyLoading && (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${
                    message.role === 'user' ? 'justify-end' : ''
                  }`}
                >
                  {message.role === 'model' && (
                    <Avatar className="h-8 w-8 border">
                      <AvatarFallback>
                        <Sparkles className="text-accent" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className="group relative">
                    <div
                      className="max-w-prose rounded-lg bg-muted p-3 text-sm"
                    >
                      <ReactMarkdown
                        className="prose prose-sm dark:prose-invert"
                        components={{
                          a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-accent underline" />,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                     {message.createdAt && (
                        <div className="invisible absolute -bottom-5 right-2 text-xs text-muted-foreground group-hover:visible">
                          {formatDistanceToNow(message.createdAt.toDate ? message.createdAt.toDate() : new Date(message.createdAt), { addSuffix: true })}
                        </div>
                      )}
                  </div>
                   {message.role === 'user' && user && (
                    <Avatar className="h-8 w-8 border">
                       {user.photoURL ? (
                          <img src={user.photoURL} alt={user.displayName || 'User'} className="rounded-full" />
                        ) : (
                          <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                        )}
                    </Avatar>
                  )}
                </div>
              ))}
              {isThinking && !historyLoading && (
                 <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8 border">
                      <AvatarFallback>
                        <Sparkles className="text-accent" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg bg-muted p-3 text-sm">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                 </div>
              )}
            </div>
          </ScrollArea>
          <div className="border-t p-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex items-center gap-2"
              >
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input
                          placeholder="Ask for a learning resource..."
                          autoComplete="off"
                          {...field}
                          disabled={historyLoading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isThinking || historyLoading}>
                  {isThinking ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Send />
                  )}
                  <span className="sr-only">Send</span>
                </Button>
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
