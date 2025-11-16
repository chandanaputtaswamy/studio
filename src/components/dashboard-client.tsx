'use client';

import { useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';

import type { Notice } from '@/lib/types';
import { NoticeList } from '@/components/notice-list';
import { FilterControls } from '@/components/filter-controls';

interface DashboardClientProps {
  initialNotices: Notice[];
  isLoading: boolean;
}


export function DashboardClient({ initialNotices, isLoading }: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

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
              Find the latest updates and announcements.
            </p>
        </div>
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
        <NoticeList notices={filteredNotices} />
      )}
    </div>
  );
}
