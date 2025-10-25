'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { summarizeLearningResource } from '@/ai/flows/summarize-learning-resource';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { DropdownMenuItem } from './ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

interface SummarizeDialogProps {
  url: string;
}

export default function SummarizeDialog({ url }: SummarizeDialogProps) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSummarize = async () => {
    setIsLoading(true);
    setSummary('');
    try {
      const result = await summarizeLearningResource({ url });
      setSummary(result.summary);
    } catch (error) {
      console.error('Summarization failed:', error);
      toast({
        variant: 'destructive',
        title: 'Summarization Failed',
        description: 'Could not generate a summary for this link.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            handleSummarize();
          }}
          className="cursor-pointer"
        >
          <Sparkles className="mr-2 h-4 w-4" />
          <span>AI Summary</span>
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="font-headline flex items-center gap-2">
            <Sparkles className="text-accent" /> AI Summary
          </DialogTitle>
          <DialogDescription>
            A quick overview of the content from the link.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {summary || 'No summary available.'}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
