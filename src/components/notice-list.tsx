import type { Notice, User } from '@/lib/types';
import { NoticeCard } from './notice-card';
import { FileQuestion } from 'lucide-react';

interface NoticeListProps {
  notices: Notice[];
  user: User | null;
}

export function NoticeList({ notices, user }: NoticeListProps) {
  if (notices.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg">
        <FileQuestion className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No Notices Found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {notices.map((notice) => (
        <NoticeCard key={notice.id} notice={notice} user={user} />
      ))}
    </div>
  );
}
