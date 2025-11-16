import { config } from 'dotenv';
config();

// Import all your flows here to register them with Genkit.
import '@/ai/flows/categorize-notices.ts';
