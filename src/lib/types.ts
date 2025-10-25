import type { Timestamp } from 'firebase/firestore';

export type ProgressStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface Resource {
  id: string;
  userId: string;
  title: string;
  url: string;
  category: string;
  tags: string[];
  progress: ProgressStatus;
  timeSpent: number;
  createdAt: Timestamp;
}

export interface ResourceFormData {
  title: string;
  url: string;
  category: string;
  tags: string[];
}
