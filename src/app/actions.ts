'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { categorizeNotice } from '@/ai/flows/categorize-notices';
import type { NoticeCategory } from './lib/types';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';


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
  const { firestore } = initializeFirebase();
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
    fileName = file.name;
    fileUrl = '#'; 
  }

  const noticeData = {
    ...data,
    fileName,
    fileUrl,
    updatedAt: serverTimestamp(),
  };

  try {
    if (id) {
        updateDocumentNonBlocking(doc(firestore, 'notices', id), noticeData);
    } else {
        const docWithTimestamp = {
            ...noticeData,
            createdAt: serverTimestamp()
        };
        addDocumentNonBlocking(collection(firestore, 'notices'), docWithTimestamp);
    }
  } catch (e: any) {
    return { message: `Server action failed: ${e.message}` };
  }


  revalidatePath('/');
  redirect('/');
}


export async function createOrUpdateNotice(prevState: FormState, formData: FormData) {
  return handleNoticeAction(prevState, formData);
}

export async function deleteNoticeAction(id: string) {
    const { firestore } = initializeFirebase();
  try {
    deleteDocumentNonBlocking(doc(firestore, 'notices', id));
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
