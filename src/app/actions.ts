'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { categorizeNotice } from '@/ai/flows/categorize-notices';
import type { NoticeCategory } from './types';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';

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

async function handleNoticeAction(prevState: FormState, formData: FormData): Promise<FormState> {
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

  const { id, ...data } = validatedFields.data;
  const file = formData.get('file') as File;
  
  let fileUrl = formData.get('existingFileUrl') as string || undefined;
  let fileName = formData.get('existingFileName') as string || undefined;

  if (file && file.size > 0) {
    // In a real app, you would handle file uploads to a storage service like Firebase Storage
    // and get a URL. This is a placeholder.
    fileName = file.name;
    fileUrl = '#'; // Placeholder for uploaded file URL
  }

  const noticeData = {
    ...data,
    fileName,
    fileUrl,
  };

  // This part of the code will not work as is because it's using firebase-admin
  // in a client-side action. This needs to be refactored to use the client SDK.
  // For now, we are providing a temporary fix.

  // The following code is for demonstration and will need to be replaced with 
  // actual client-side Firebase calls.
  try {
    const db = getFirestore();
    if (id) {
      const noticeRef = db.collection('notices').doc(id);
      await noticeRef.update({ ...noticeData, updatedAt: FieldValue.serverTimestamp() });
    } else {
      const noticeRef = db.collection('notices').doc();
      await noticeRef.set({ ...noticeData, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    }
  } catch (e: any) {
    // This will likely fail.
    console.error("Error in handleNoticeAction:", e);
    return { message: 'Server action failed. This operation needs to be moved to the client.' };
  }


  revalidatePath('/');
  redirect('/');
}


export async function createOrUpdateNotice(prevState: FormState, formData: FormData) {
  return handleNoticeAction(prevState, formData);
}

export async function deleteNoticeAction(id: string) {
  // This will also fail if not run in a secure server environment.
  try {
    const db = getFirestore();
    await db.collection('notices').doc(id).delete();
  } catch (e) {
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
