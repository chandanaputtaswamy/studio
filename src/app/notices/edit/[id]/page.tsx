import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';

import { Header } from '@/components/header';
import { NoticeForm } from '@/components/notice-form';
import { getCurrentUser } from '@/lib/auth';
import { notices } from '@/lib/mock-data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';


interface EditNoticePageProps {
  params: {
    id: string;
  };
}

export default async function EditNoticePage({ params }: EditNoticePageProps) {
  const user = await getCurrentUser();
  
  if (user?.role !== 'faculty') {
    redirect('/');
  }
  
  const notice = notices.find(n => n.id === params.id);
  
  if (!notice) {
    notFound();
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header user={user} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Edit Notice</CardTitle>
              <CardDescription>Modify the details of the notice below.</CardDescription>
            </CardHeader>
            <CardContent>
              <NoticeForm notice={notice} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
