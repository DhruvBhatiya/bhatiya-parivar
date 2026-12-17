import React, { Suspense } from 'react';
import { requireFamilyAdmin } from '@/lib/family-auth';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';
import AdminAuthGate from '@/components/admin/family/AdminAuthGate';

async function ProtectedAdminDashboard() {
  const auth = await requireFamilyAdmin();

  if (!auth.authorized) {
    return (
      <AdminAuthGate>
        <AdminDashboardClient adminIdentifier="ADMIN_STUDIO" />
      </AdminAuthGate>
    );
  }

  return <AdminDashboardClient adminIdentifier={auth.adminIdentifier} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F2]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-[#142B4A]/25 border-t-[#142B4A] rounded-full animate-spin" />
            <p className="text-xs font-semibold text-[#142B4A]">Loading Protected Admin Panel...</p>
          </div>
        </div>
      }
    >
      <ProtectedAdminDashboard />
    </Suspense>
  );
}
