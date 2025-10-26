'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-learning-resource.ts';
import '@/ai/flows/assistant-flow.ts';
