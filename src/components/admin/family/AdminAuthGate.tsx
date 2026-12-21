'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';

export default function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d.authenticated) {
          setAuthenticated(true);
        } else {
          setAuthenticated(false);
          router.replace('/admin/login?reason=auth_required');
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
        router.replace('/admin/login?reason=auth_required');
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (!authenticated) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-10 h-10 rounded-xl bg-[#142B4A] text-[#D4A84F] flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#142B4A]">
            {authenticated === false ? 'Redirecting to Admin Login...' : 'Verifying Administrator session...'}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
