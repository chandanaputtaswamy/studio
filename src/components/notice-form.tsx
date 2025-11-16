'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Wand2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { noticeCategories } from '@/lib/types';
import { autoCategorizeAction } from '@/app/actions';

import { useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';


const noticeFormSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  description: z.string().min(10, 'Description must be at least 10 characters long.'),
  category: z.enum(noticeCategories, {
    required_error: 'Please select a category.',
  }),
});

type NoticeFormValues = z.infer<typeof noticeFormSchema>;

export function NoticeForm() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCategorizing, setIsCategorizing] = useState(false);

  const form = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeFormSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const handleAutoCategorize = async () => {
    const title = form.getValues('title');
    const description = form.getValues('description');

    if (!title || !description) {
      toast({
        variant: 'destructive',
        title: 'Cannot Categorize',
        description: 'Please provide a title and description before using auto-categorization.',
      });
      return;
    }

    setIsCategorizing(true);
    const { category, error } = await autoCategorizeAction(title, description);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Categorization Failed',
        description: error,
      });
    } else if (category) {
      form.setValue('category', category, { shouldValidate: true });
      toast({
        title: 'Category Suggested!',
        description: `We've set the category to "${category}".`,
      });
    }
    setIsCategorizing(false);
  };

  const onSubmit = (data: NoticeFormValues) => {
    if (!firestore) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Database not available. Please try again later.',
        });
        return;
    }
    setIsSubmitting(true);
    const noticesCollection = collection(firestore, 'notices');
    
    const newNotice = {
        ...data,
        id: uuidv4(),
        postedBy: 'anonymous_user', // Since there is no auth
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    addDocumentNonBlocking(noticesCollection, newNotice)
      .then(() => {
        toast({
            title: 'Notice Posted!',
            description: 'Your notice has been successfully posted to the board.',
        });
        router.push('/');
        router.refresh();
      })
      .catch((err) => {
        toast({
          variant: 'destructive',
          title: 'Failed to post notice',
          description: 'An error occurred while saving the notice. Please try again.',
        });
        console.error('Error adding document: ', err);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notice Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Final Exam Schedule" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Provide a detailed description of the notice..."
                  className="resize-y min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
                <div className="flex items-center gap-2">
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {noticeCategories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                            {cat}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleAutoCategorize}
                        disabled={isCategorizing}
                    >
                        {isCategorizing ? (
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                           <Wand2 className="mr-2 h-4 w-4" />
                        )}
                        Auto-Categorize
                    </Button>
                </div>
              <FormDescription>
                Choose the category that best fits your notice. Use Auto-Categorize for an AI suggestion.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.push('/')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Post Notice
          </Button>
        </div>
      </form>
    </Form>
  );
}
