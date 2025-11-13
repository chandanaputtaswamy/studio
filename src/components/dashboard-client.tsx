'use client';

import { useState, useMemo, useEffect } from 'react';
import { PlusCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

import type { Notice } from '@/lib/types';
import type { User as FirebaseUser } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { NoticeList } from '@/components/notice-list';
import { FilterControls } from '@/components/filter-controls';

interface DashboardClientProps {
  initialNotices: Notice[];
  user: FirebaseUser | null;
  isLoading: boolean;
}

async function getUserRole(firestore: any, userId: string): Promise<string> {
    if (!firestore || !userId) return 'student';
    try {
        const userDocRef = doc(firestore, 'users', userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            return userDoc.data().role || 'student';
        }
    } catch (error) {
        console.error("Error fetching user role:", error);
    }
    return 'student';
}

export function DashboardClient({ initialNotices, user, isLoading }: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [userRole, setUserRole] = useState('student');
  const firestore = useFirestore();

  useEffect(() => {
    async function fetchUserRole() {
        if (user && firestore) {
            const role = await getUserRole(firestore, user.uid);
            setUserRole(role);
        }
    }
    fetchUserRole();
  }, [user, firestore]);

  const filteredNotices = useMemo(() => {
    return initialNotices.filter((notice) => {
      const noticeDate = notice.createdAt ? new Date(notice.createdAt) : new Date();
      
      const matchesSearch = notice.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            notice.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || notice.category === selectedCategory;
      
      const matchesDate = 
        (!dateRange.from || noticeDate >= dateRange.from) && 
        (!dateRange.to || noticeDate <= dateRange.to);

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [initialNotices, searchQuery, selectedCategory, dateRange]);

  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <div className="flex-grow w-full">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Notice Board</h1>
            <p className="text-muted-foreground">
              {userRole === 'faculty' ? 'Manage and post notices for the college.' : 'Find the latest updates and announcements.'}
            </p>
        </div>
        {userRole === 'faculty' && (
          <Button asChild>
            <Link href="/notices/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Post New Notice
            </Link>
          </Button>
        )}
      </div>
      
      <FilterControls
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />
      
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <NoticeList notices={filteredNotices} userRole={userRole} />
      )}
    </div>
  );
}
