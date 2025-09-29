import { Header } from '@/components/header';
import { notices } from '@/lib/mock-data';
import { getCurrentUser } from '@/lib/auth';
import { DashboardClient } from '@/components/dashboard-client';
import type { Notice } from '@/lib/types';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  // In a real app, this would be a DB query.
  const allNotices: Notice[] = notices.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header user={user} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <DashboardClient initialNotices={allNotices} user={user} />
      </main>
    </div>
  );
}
