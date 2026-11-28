'use client';
import { useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Loader2 } from 'lucide-react';

export default function SessionResetPage() {
  useEffect(() => {
    const timer = setTimeout(() => {
      void signOut({ callbackUrl: '/login' });
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex h-screen w-full items-center justify-center flex-col gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      <span className="text-muted-foreground">Signing out of the expired session…</span>
    </div>
  );
}
