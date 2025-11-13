import type { Notice } from '@/lib/types';
import { NoticeCard } from './notice-card';
import { FileQuestion } from 'lucide-react';

interface NoticeListProps {
  notices: Notice[];
  userRole: 'student' | 'faculty';
}

export function NoticeList({ notices, userRole }: NoticeListProps) {
  if (notices.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg">
        <FileQuestion className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No Notices Found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your search or filter criteria, or check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {notices.map((notice) => (
        <NoticeCard key={notice.id} notice={notice} userRole={userRole} />
      ))}
    </div>
  );
}
