'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

import { Header } from '@/components/header';
import { NoticeForm } from '@/components/notice-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function NewNoticePage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const checkRole = async () => {
      if (firestore) {
        const userDoc = await getDoc(doc(firestore, 'users', user.uid));
        if (userDoc.exists() && userDoc.data().role === 'faculty') {
          setIsAuthorized(true);
        } else {
          router.push('/');
        }
      }
      setIsLoading(false);
    };

    checkRole();
  }, [user, isUserLoading, firestore, router]);

  if (isLoading || isUserLoading || !isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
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
