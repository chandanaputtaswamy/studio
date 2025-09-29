'use client';

import { useState, useMemo } from 'react';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

import type { Notice, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { NoticeList } from '@/components/notice-list';
import { FilterControls } from '@/components/filter-controls';

interface DashboardClientProps {
  initialNotices: Notice[];
  user: User | null;
}

export function DashboardClient({ initialNotices, user }: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  const filteredNotices = useMemo(() => {
    return initialNotices.filter((notice) => {
      const noticeDate = new Date(notice.createdAt);
      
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
              {user?.role === 'faculty' ? 'Manage and post notices for the college.' : 'Find the latest updates and announcements.'}
            </p>
        </div>
        {user?.role === 'faculty' && (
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
      
      <NoticeList notices={filteredNotices} user={user} />
    </div>
  );
}
