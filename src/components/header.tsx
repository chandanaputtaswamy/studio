'use client';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Logo } from './logo';
import { Button } from './ui/button';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Logo />
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Button asChild>
            <Link href="/new">
              <PlusCircle className="mr-2 h-5 w-5" />
              Post a Notice
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
