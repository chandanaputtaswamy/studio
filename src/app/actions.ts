'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getFirestore } from 'firebase-admin/firestore';
import { FieldValue } from 'firebase-admin/firestore';

import { categorizeNotice } from '@/ai/flows/categorize-notices';
import type { NoticeCategory } from '@/app/types';

// This is a placeholder as we transition away from mock data
async function getCurrentUser() {
    // In a real app, this would get the user from a session or token
    // For now, let's assume we can get the UID from somewhere
    // This part will need to be replaced with real auth context
    return { id: 'user-1' }; // This is not secure and just for demonstration
}


const NoticeSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(10, 'Description must be at least 10 characters long.'),
  category: z.enum(['Academic', 'Exams', 'Events', 'Placement']),
  postedBy: z.string(),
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
  const user = await getCurrentUser(); // This is not correct, needs auth context.
   if (!user) {
    return { message: 'Authentication error.' };
  }

  const validatedFields = NoticeSchema.safeParse({
    id: formData.get('id') as string,
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    category: formData.get('category') as NoticeCategory,
    postedBy: formData.get('postedBy') as string,
  });

  if (!validatedFields.success) {
    return {
      message: 'Validation failed. Please check your input.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { id, title, description, category, postedBy } = validatedFields.data;
  const file = formData.get('file') as File;

  const newNoticeData: any = {
    title,
    description,
    category,
    postedBy,
    updatedAt: FieldValue.serverTimestamp(),
  };

  // In a real app, you would handle file uploads to a storage service like Firebase Storage
  // and get a URL.
  if (file && file.size > 0) {
    newNoticeData.fileName = file.name;
    newNoticeData.fileUrl = '#'; // Placeholder for uploaded file URL
  }

  try {
    const db = getFirestore();
    if (id) {
      const noticeRef = db.collection('notices').doc(id);
      await noticeRef.update(newNoticeData);
    } else {
      const noticeRef = db.collection('notices').doc();
      newNoticeData.createdAt = FieldValue.serverTimestamp();
      await noticeRef.set(newNoticeData);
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

export async function deleteNoticeAction(id: string) {
  try {
    const db = getFirestore();
    await db.collection('notices').doc(id).delete();
  } catch (e) {
      // For the user, we just want to continue
      console.error("Failed to delete notice: ", e);
  }
  revalidatePath('/');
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
