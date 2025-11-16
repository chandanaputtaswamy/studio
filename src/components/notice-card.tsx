'use client';
import { formatDistanceToNow } from 'date-fns';
import {
  BookOpen,
  CalendarCheck,
  PartyPopper,
  Briefcase,
  Download,
} from 'lucide-react';

import type { Notice, NoticeCategory } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface NoticeCardProps {
  notice: Notice;
}

const categoryIcons: Record<NoticeCategory, React.ReactNode> = {
  Academic: <BookOpen className="h-4 w-4" />,
  Exams: <CalendarCheck className="h-4 w-4" />,
  Events: <PartyPopper className="h-4 w-4" />,
  Placement: <Briefcase className="h-4 w-4" />,
};

const categoryColors: Record<NoticeCategory, string> = {
    Academic: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    Exams: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    Events: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    Placement: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
}

export function NoticeCard({ notice }: NoticeCardProps) {
  const timeAgo = notice.createdAt ? formatDistanceToNow(new Date(notice.createdAt), { addSuffix: true }) : 'just now';

  return (
    <Card className="flex flex-col h-full transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <Badge className={`flex items-center gap-2 w-fit ${categoryColors[notice.category]}`}>
                  {categoryIcons[notice.category]}
                  <span>{notice.category}</span>
                </Badge>
                <CardTitle className="mt-4 font-headline text-xl">{notice.title}</CardTitle>
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <CardDescription>{notice.description}</CardDescription>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-sm text-muted-foreground">
        <span>{timeAgo}</span>
        {notice.fileUrl && (
          <Button variant="outline" size="sm" asChild>
            <a href={notice.fileUrl} download={notice.fileName}>
              <Download className="mr-2 h-4 w-4" />
              {notice.fileName || 'Download'}
            </a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
