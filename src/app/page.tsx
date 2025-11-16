'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { collection, query, orderBy, onSnapshot, Unsubscribe } from 'firebase/firestore';

import { Header } from '@/components/header';
import { NoticeList } from '@/components/notice-list';
import { Loader2 } from 'lucide-react';
import type { Notice } from '@/lib/types';

export default function DashboardPage() {
  const firestore = useFirestore();
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [isLoadingNotices, setIsLoadingNotices] = useState(true);

  useEffect(() => {
    if (!firestore) return;

    const noticesQuery = query(collection(firestore, 'notices'), orderBy('createdAt', 'desc'));
    
    const unsubscribe: Unsubscribe = onSnapshot(noticesQuery, (snapshot) => {
      const noticesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notice[];
      setNotices(noticesData);
      setIsLoadingNotices(false);
    }, (error) => {
      console.error("Error fetching notices:", error);
      setIsLoadingNotices(false);
      setNotices([]); // Set to empty array on error
    });

    return () => unsubscribe();
  }, [firestore]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="container mx-auto">
          <div className="flex-grow w-full mb-6">
              <h1 className="text-3xl font-bold tracking-tight font-headline">Notice Board</h1>
              <p className="text-muted-foreground">
                Find the latest updates and announcements.
              </p>
          </div>
          {isLoadingNotices || !notices ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="ml-4 text-muted-foreground">Loading Notices...</p>
            </div>
          ) : (
            <NoticeList notices={notices || []} />
          )}
        </div>
      </main>
    </div>
  );
}
