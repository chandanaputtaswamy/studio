'use client';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import {
  BookOpen,
  CalendarCheck,
  PartyPopper,
  Briefcase,
  Download,
  MoreVertical,
  Edit,
  Trash2,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { deleteNoticeAction } from '@/app/actions';
import { useUser } from '@/firebase';

interface NoticeCardProps {
  notice: Notice;
  userRole: 'student' | 'faculty';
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

export function NoticeCard({ notice, userRole }: NoticeCardProps) {
  const timeAgo = notice.createdAt ? formatDistanceToNow(new Date(notice.createdAt), { addSuffix: true }) : 'just now';
  const { user } = useUser();

  const canEdit = userRole === 'faculty' && user && user.uid === notice.postedBy;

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
          {canEdit && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/notices/edit/${notice.id}`} className="flex items-center">
                    <Edit className="mr-2 h-4 w-4" />
                    <span>Edit</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/50"
                  onSelect={async (e) => {
                    e.preventDefault();
                    if(confirm('Are you sure you want to delete this notice?')) {
                      await deleteNoticeAction(notice.id);
                    }
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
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
