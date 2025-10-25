
'use client';

import { useState, useEffect, useRef } from 'react';
import { Timer, Pause, Save } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import type { Resource } from '@/lib/types';
import { formatTime } from '@/lib/format-time';
import { updateResource } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';

interface StudyTimerDialogProps {
  resource: Resource;
  userId: string;
}

export default function StudyTimerDialog({ resource, userId }: StudyTimerDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTime, setInitialTime] = useState(0); 
  const [sessionTime, setSessionTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const firestore = useFirestore();
  
  useEffect(() => {
    if (isOpen) {
      setInitialTime(resource.timeSpent || 0);
      setSessionTime(0);
      setIsActive(false);
    }
  }, [isOpen, resource.timeSpent]);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSessionTime((prev) => prev + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const handleToggle = () => setIsActive(!isActive);

  const handleSaveAndClose = async () => {
    if (isActive) setIsActive(false);
    
    const newTotalTime = initialTime + sessionTime;
    try {
      await updateResource(firestore, userId, resource.id, { timeSpent: newTotalTime });
      toast({
        title: 'Time Saved!',
        description: `Your study session for "${resource.title}" has been recorded.`,
      });
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to save time:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh!',
        description: 'There was a problem saving your study time.',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <Timer className="mr-2 h-4 w-4" />
          <span>Study Timer</span>
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline flex items-center gap-2">
            <Timer className="text-primary" /> Study Timer
          </DialogTitle>
          <DialogDescription>
            Track time spent on: <span className="font-semibold text-foreground">{resource.title}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="my-8 flex flex-col items-center justify-center gap-4">
            <div className="text-center">
                <p className="text-sm text-muted-foreground">This Session</p>
                <p className="text-6xl font-bold font-code tracking-tighter text-primary">
                    {formatTime(sessionTime)}
                </p>
            </div>
            <div className="text-center">
                <p className="text-sm text-muted-foreground">Total Time</p>
                 <p className="text-2xl font-semibold font-code text-muted-foreground tracking-tight">
                    {formatTime(initialTime + sessionTime)}
                </p>
            </div>
        </div>
        <DialogFooter className="flex-col sm:flex-row sm:justify-between gap-2">
          <Button variant={isActive ? 'outline' : 'default'} onClick={handleToggle} className="w-full sm:w-auto">
            {isActive ? <Pause className="mr-2" /> : <Timer className="mr-2" />}
            {isActive ? 'Pause' : 'Start'}
          </Button>
          <Button onClick={handleSaveAndClose} disabled={sessionTime === 0} className="w-full sm:w-auto">
              <Save className="mr-2" />
              Save & Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
