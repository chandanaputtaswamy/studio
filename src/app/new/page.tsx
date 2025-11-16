'use client';
import { Header } from '@/components/header';
import { NoticeForm } from '@/components/notice-form';

export default function NewNoticePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="container mx-auto">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight font-headline mb-2">Post a New Notice</h1>
            <p className="text-muted-foreground mb-8">Fill out the form below to post a new notice to the board.</p>
            <NoticeForm />
          </div>
        </div>
      </main>
    </div>
  );
}
