'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { formatISO } from 'date-fns';
import type { Notice, NoticeCategory, UserRole } from './types';
import { categorizeNotice } from '@/ai/flows/categorize-notices';
import { getFirestore } from 'firebase-admin/firestore';
import { FieldValue } from 'firebase-admin/firestore';

// This import is temporary, will be replaced with real auth
// import { getCurrentUser as getMockCurrentUser } from '@/lib/auth';


// This is a placeholder as we transition away from mock data
async function getCurrentUser() {
    // In a real app, this would get the user from a session
    return { id: 'user-1', role: 'faculty' };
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
  const user = await getCurrentUser();
  if (!user) {
    return { message: 'Authentication error.' };
  }


  const { id, title, description, category } = validatedFields.data;
  const file = formData.get('file') as File;

  const newNoticeData = {
    title,
    description,
    category,
    postedBy: user.id, // Real user ID
    updatedAt: FieldValue.serverTimestamp(),
    fileName: file && file.size > 0 ? file.name : null,
    fileUrl: file && file.size > 0 ? '#' : null, // Placeholder, upload logic needed
  };

  try {
    const db = getFirestore();
    if (id) {
      const noticeRef = db.collection('notices').doc(id);
      await noticeRef.update(newNoticeData);
    } else {
      const noticeRef = db.collection('notices').doc();
      await noticeRef.set({
        ...newNoticeData,
        createdAt: FieldValue.serverTimestamp(),
      });
    }
  } catch (e: any) {
    return { message: 'An unexpected error occurred: ' + e.message };
  }

  revalidatePath('/');
  redirect('/');
}

export async function createOrUpdateNotice(prevState: FormState, formData: FormData) {
  return handleNoticeAction(prevState, formData);
}

export async function deleteNotice(id: string) {
  try {
    const db = getFirestore();
    await db.collection('notices').doc(id).delete();
  } catch (e) {
      // For the user, we just want to continue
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
