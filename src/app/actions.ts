'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { formatISO } from 'date-fns';
import { notices } from '@/lib/mock-data';
import type { Notice, NoticeCategory, UserRole } from './types';
import { categorizeNotice } from '@/ai/flows/categorize-notices';

export async function switchUserRole(role: UserRole) {
  cookies().set('user-role', role, { path: '/' });
  redirect('/');
}

const NoticeSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(10, 'Description must be at least 10 characters long.'),
  category: z.enum(['Academic', 'Exams', 'Events', 'Placement']),
});

export type FormState = {
  message: string;
  errors?: {
    title?: string[];
    description?: string[];
    category?: string[];
  };
};

async function handleNoticeAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = NoticeSchema.safeParse({
    id: formData.get('id') as string,
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    category: formData.get('category') as NoticeCategory,
  });

  if (!validatedFields.success) {
    return {
      message: 'Validation failed. Please check your input.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { id, title, description, category } = validatedFields.data;
  const file = formData.get('file') as File;

  const newNoticeData = {
    title,
    description,
    category,
    postedBy: 'user-1', // Mocked faculty user
    updatedAt: formatISO(new Date()),
    fileName: file && file.size > 0 ? file.name : undefined,
    fileUrl: file && file.size > 0 ? '#' : undefined,
  };

  try {
    if (id) {
      // Update existing notice
      const index = notices.findIndex((n) => n.id === id);
      if (index !== -1) {
        notices[index] = { ...notices[index], ...newNoticeData };
      }
    } else {
      // Create new notice
      const newNotice: Notice = {
        ...newNoticeData,
        id: `notice-${Date.now()}`,
        createdAt: formatISO(new Date()),
      };
      notices.unshift(newNotice);
    }
  } catch (e) {
    return { message: 'An unexpected error occurred.' };
  }

  revalidatePath('/');
  redirect('/');
}

export async function createOrUpdateNotice(prevState: FormState, formData: FormData) {
  return handleNoticeAction(prevState, formData);
}

export async function deleteNotice(id: string) {
  const index = notices.findIndex((n) => n.id === id);
  if (index !== -1) {
    notices.splice(index, 1);
  }
  revalidatePath('/');
  redirect('/');
}


export async function autoCategorizeAction(
  title: string,
  description: string
): Promise<{ category: NoticeCategory | null; error: string | null }> {
  if (!title || !description) {
    return { category: null, error: 'Title and description are required for categorization.' };
  }

  try {
    const result = await categorizeNotice({ title, description });
    return { category: result.category, error: null };
  } catch (error) {
    console.error('AI categorization failed:', error);
    return { category: null, error: 'Failed to categorize notice. Please select a category manually.' };
  }
}
