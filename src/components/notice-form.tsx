'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2, Loader2, Upload } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useUser } from '@/firebase';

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
import { toast } from '@/hooks/use-toast';
import { createOrUpdateNotice, autoCategorizeAction } from '@/app/actions';
import type { Notice, NoticeCategory } from '@/lib/types';
import { noticeCategories } from '@/lib/types';

interface NoticeFormProps {
  notice?: Notice;
}

const formSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, { message: 'Title must be at least 5 characters long.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters long.' }),
  category: z.enum(noticeCategories, { required_error: 'Please select a category.' }),
  file: z.any().optional(),
  postedBy: z.string(),
  existingFileUrl: z.string().optional(),
  existingFileName: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {isEditing ? 'Updating...' : 'Posting...'}
        </>
      ) : (
        isEditing ? 'Update Notice' : 'Post Notice'
      )}
    </Button>
  );
}

export function NoticeForm({ notice }: NoticeFormProps) {
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [fileName, setFileName] = useState(notice?.fileName || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useUser();

  const [state, formAction] = useFormState(createOrUpdateNotice, { message: '' });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: notice?.id,
      title: notice?.title || '',
      description: notice?.description || '',
      category: notice?.category,
      postedBy: user?.uid,
      existingFileUrl: notice?.fileUrl,
      existingFileName: notice?.fileName,
    },
  });

   useEffect(() => {
    if (user) {
      form.setValue('postedBy', user.uid);
    }
  }, [user, form]);
  
  useEffect(() => {
    if(state.message && !state.errors) {
        toast({
            variant: "destructive",
            title: "Error",
            description: state.message,
        });
    }
  }, [state])

  const handleAutoCategorize = async () => {
    setIsCategorizing(true);
    const title = form.getValues('title');
    const description = form.getValues('description');
    
    const result = await autoCategorizeAction(title, description);

    if (result.category) {
      form.setValue('category', result.category, { shouldValidate: true });
      toast({
        title: 'Category Suggested',
        description: `We've suggested the "${result.category}" category based on the content.`,
      });
    } else if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Categorization Failed',
        description: result.error,
      });
    }
    setIsCategorizing(false);
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      form.setValue('file', file);
    }
  };

  if (!user) {
    return <p>You must be logged in to create a notice.</p>;
  }

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-8">
        <input type="hidden" name="postedBy" value={user.uid} />
        {notice && <input type="hidden" name="id" value={notice.id} />}
        {notice?.fileUrl && <input type="hidden" name="existingFileUrl" value={notice.fileUrl} />}
        {notice?.fileName && <input type="hidden" name="existingFileName" value={notice.fileName} />}
        
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Mid-Term Examination Schedule" {...field} />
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
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex flex-col sm:flex-row gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {noticeCategories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormItem className="flex flex-col justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleAutoCategorize}
              disabled={isCategorizing || !form.watch('title') || !form.watch('description')}
            >
              {isCategorizing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Suggest with AI
            </Button>
          </FormItem>
        </div>

        <FormField
          control={form.control}
          name="file"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Attach File (PDF/Image)</FormLabel>
              <FormControl>
                <>
                  <Input 
                    type="file" 
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="application/pdf,image/*"
                    name="file"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {fileName ? 'Change File' : 'Upload File'}
                  </Button>
                </>
              </FormControl>
              {fileName && <FormDescription>Selected file: {fileName}</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <SubmitButton isEditing={!!notice} />
        </div>
      </form>
    </Form>
  );
}
