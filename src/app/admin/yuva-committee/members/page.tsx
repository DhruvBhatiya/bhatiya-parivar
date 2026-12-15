'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AdminAuthGate from '@/components/admin/family/AdminAuthGate';
import YuvaCommitteeMembersClient from '@/components/admin/yuva/YuvaCommitteeMembersClient';

export default function AdminYuvaCommitteeMembersPage() {
  return (
    <AdminAuthGate>
      <div className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Studio</span>
          </Link>
        </div>
        <YuvaCommitteeMembersClient />
      </div>
    </AdminAuthGate>
  );
}
