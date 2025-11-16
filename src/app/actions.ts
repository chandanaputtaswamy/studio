'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { categorizeNotice } from '@/ai/flows/categorize-notices';
import type { NoticeCategory } from './lib/types';

export async function autoCategorizeAction(
  title: string,
  description: string
): Promise<{ category: NoticeCategory | null; error: string | null }> {
  if (!title || !description) {
    return { category: null, error: 'Title and description are required for categorization.' };
  }

  try {
    const result = await categorizeNotice({ title, description });
    revalidatePath('/new');
    return { category: result.category, error: null };
  } catch (error) {
    console.error('AI categorization failed:', error);
    return { category: null, error: 'Failed to categorize notice. Please select a category manually.' };
  }
}
