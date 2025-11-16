'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

import { Header } from '@/components/header';
import { DashboardClient } from '@/components/dashboard-client';
import { Loader2 } from 'lucide-react';
import type { Notice } from '@/lib/types';

export default function DashboardPage() {
  const firestore = useFirestore();

  const noticesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'notices'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: notices, isLoading: isLoadingNotices } = useCollection<Notice>(noticesQuery);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        {isLoadingNotices || !notices ? (
           <div className="flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-background">
             <Loader2 className="h-12 w-12 animate-spin text-primary" />
             <p className="mt-4 text-muted-foreground">Loading Notices...</p>
           </div>
        ) : (
          <DashboardClient initialNotices={notices || []} isLoading={isLoadingNotices} />
        )}
      </main>
    </div>
  );
}
