'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, notFound } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

import { Header } from '@/components/header';
import { NoticeForm } from '@/components/notice-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import type { Notice } from '@/lib/types';


export default function EditNoticePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const noticeRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'notices', id);
  }, [firestore, id]);

  const { data: notice, isLoading: isLoadingNotice } = useDoc<Notice>(noticeRef);

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const checkRoleAndOwnership = async () => {
      if (firestore && notice) {
        const userDoc = await getDoc(doc(firestore, 'users', user.uid));
        // A faculty member can edit a notice they posted
        if (userDoc.exists() && userDoc.data().role === 'faculty' && notice.postedBy === user.uid) {
          setIsAuthorized(true);
        } else {
          router.push('/');
        }
      }
       if(!isLoadingNotice) {
        setIsLoading(false);
       }
    };

    checkRoleAndOwnership();
  }, [user, isUserLoading, firestore, router, notice, isLoadingNotice]);

  if (isLoading || isLoadingNotice) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!notice) {
    return notFound();
  }
  
  if (!isAuthorized) {
     return (
      <div className="flex min-h-screen items-center justify-center">
        <p>You are not authorized to edit this notice.</p>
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
