'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

import { Header } from '@/components/header';
import { DashboardClient } from '@/components/dashboard-client';
import { Loader2 } from 'lucide-react';
import type { Notice } from '@/lib/types';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const noticesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'notices');
  }, [firestore]);

  const { data: notices, isLoading: isLoadingNotices } = useCollection<Notice>(noticesQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const sortedNotices = (notices || []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header user={user} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <DashboardClient initialNotices={sortedNotices} user={user} isLoading={isLoadingNotices} />
      </main>
    </div>
  );
}
