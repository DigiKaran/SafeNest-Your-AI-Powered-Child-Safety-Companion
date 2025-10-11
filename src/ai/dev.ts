'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/detect-suspicious-activity.ts';
import '@/ai/flows/filter-unsafe-content.ts';
import '@/ai/flows/personalized-learning-path.ts';
import '@/ai/flows/voice-assistant-for-kids.ts';
import '@/ai/flows/identify-object.ts';
