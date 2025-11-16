import { Eye } from 'lucide-react';
import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="CollegeEye Home">
      <Eye className="h-7 w-7 text-primary" />
      <h1 className="text-2xl font-bold font-headline text-slate-900 dark:text-slate-50">
        CollegeEye
      </h1>
    </Link>
  );
}
