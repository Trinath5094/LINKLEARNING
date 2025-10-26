'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  GitBranch,
  Target,
  Wrench,
  Zap,
} from 'lucide-react';

const presentationData = [
  {
    id: 1,
    title: 'Problem Statement',
    icon: Target,
    points: [
      'Learners are overwhelmed with a flood of online resources like articles, videos, and tutorials.',
      'Keeping track of valuable links is chaotic, often leading to scattered bookmarks and lost information.',
      'There is no simple way to monitor learning progress or track time spent on different subjects.',
    ],
  },
  {
    id: 2,
    title: 'Proposed Solution',
    icon: Zap,
    points: [
      'LinkLearn: A centralized micro-library to save, organize, and track all your learning resources.',
      'Easily save links with custom titles, categories, and tags for quick retrieval.',
      'Track your progress from "Not Started" to "Completed" and monitor time spent with a built-in study timer.',
      'Leverage AI to generate quick summaries of your saved resources.',
    ],
  },
  {
    id: 3,
    title: 'Tech Stack / Tools',
    icon: Wrench,
    points: [
      'Frontend: Next.js & React with TypeScript for a robust, type-safe user interface.',
      'UI: ShadCN UI components and Tailwind CSS for a modern, responsive design.',
      'Backend & Database: Firebase for authentication and Firestore for real-time data storage.',
      'Generative AI: Genkit and Google Gemini for powerful features like AI-driven content summarization.',
    ],
  },
  {
    id: 4,
    title: 'Expected Outcome & Impact',
    icon: GitBranch,
    points: [
      'A more organized and focused learning experience for users.',
      'Increased retention and completion of learning materials through better tracking and management.',
      'Empower users with insights into their learning habits and time investment via an analytics dashboard.',
      'Provide a streamlined, all-in-one platform that reduces cognitive load and enhances productivity.',
    ],
  },
];

export default function PresentationPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline text-primary">
          LinkLearn: Project Overview
        </h1>
        <p className="text-muted-foreground mt-2">
          A short presentation on the vision and plan.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {presentationData.map((slide) => (
          <Card key={slide.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 font-headline">
                <slide.icon className="h-8 w-8 text-accent" />
                <span className="text-2xl">{slide.title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <ul className="space-y-4 text-muted-foreground">
                {slide.points.map((point, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">&#8227;</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
