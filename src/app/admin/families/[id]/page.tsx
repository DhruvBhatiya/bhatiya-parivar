import React, { Suspense } from 'react';
import FamilyDetailsClient from '@/components/admin/family/FamilyDetailsClient';
import AdminAuthGate from '@/components/admin/family/AdminAuthGate';

export default function FamilyDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-4">
          <div className="h-44 rounded-3xl border border-border bg-surface animate-pulse" />
          <div className="h-64 rounded-3xl border border-border bg-surface animate-pulse" />
        </div>
      }
    >
      <AdminAuthGate>
        <FamilyDetailsClient params={params} />
      </AdminAuthGate>
    </Suspense>
  );
}
