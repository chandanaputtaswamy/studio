import { redirect } from 'next/navigation';

import { Header } from '@/components/header';
import { NoticeForm } from '@/components/notice-form';
import { getCurrentUser } from '@/lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default async function NewNoticePage() {
  const user = await getCurrentUser();
  
  if (user?.role !== 'faculty') {
    redirect('/');
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header user={user} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Create New Notice</CardTitle>
              <CardDescription>Fill out the form below to post a new notice for students and faculty.</CardDescription>
            </CardHeader>
            <CardContent>
              <NoticeForm />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
