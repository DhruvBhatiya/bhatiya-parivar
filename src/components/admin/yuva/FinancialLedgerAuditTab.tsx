'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Receipt,
  Download,
  Calendar,
  Clock,
  History,
  FileSpreadsheet,
  AlertCircle,
} from 'lucide-react';
import { AuditLog } from '@/types/yuva';
import { useToast } from '@/components/Toast';

export default function FinancialLedgerAuditTab() {
  const { showToast } = useToast();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLedgerAndAudit();
  }, []);

  async function loadLedgerAndAudit() {
    setLoading(true);
    try {
      const [logsRes, summaryRes] = await Promise.all([
        fetch('/api/yuva/audit-logs'),
        fetch('/api/yuva/stats'),
      ]);

      const logsData = await logsRes.json();
      const summaryData = await summaryRes.json();

      if (logsData.logs) setAuditLogs(logsData.logs);
      if (summaryData.summary) setSummary(summaryData.summary);
    } catch {
      showToast('Error loading ledger data', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleExportCSV = () => {
    if (auditLogs.length === 0) {
      showToast('No logs to export', 'warning');
      return;
    }

    const headers = ['Timestamp', 'User', 'Action', 'Entity Type', 'Entity ID', 'Details'];
    const rows = auditLogs.map((l) => [
      `"${new Date(l.created_at).toLocaleString()}"`,
      `"${l.user_id}"`,
      `"${l.action}"`,
      `"${l.entity_type}"`,
      `"${l.entity_id}"`,
      `"${JSON.stringify(l.new_values || {}).replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bhatiya_parivar_yuva_audit_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Audit ledger exported to CSV', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Financial Health Balance Card */}
      <div className="p-8 rounded-3xl border border-border bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-surface shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Yuva Committee Financial Ledger
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-text-primary mt-1">
              Available Balance: <span className="text-primary">₹{summary?.availableBalance || 0}</span>
            </h2>
            <p className="text-xs text-text-secondary mt-1">
              Formula: Verified Member Collections (₹{summary?.totalCollected || 0}) − Approved Expenses (₹{summary?.totalExpenses || 0})
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shrink-0 transition-transform hover:scale-105"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Audit Trail (CSV)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border">
          <div className="p-4 rounded-2xl bg-surface border border-border">
            <span className="text-[11px] font-semibold text-text-muted uppercase">Verified Collections</span>
            <div className="text-xl font-black text-emerald-600 mt-1">₹{summary?.totalCollected || 0}</div>
            <span className="text-[10px] text-text-secondary">From all active members</span>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-border">
            <span className="text-[11px] font-semibold text-text-muted uppercase">Approved Expenses</span>
            <div className="text-xl font-black text-rose-600 mt-1">₹{summary?.totalExpenses || 0}</div>
            <span className="text-[10px] text-text-secondary">Audited social & event costs</span>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-border">
            <span className="text-[11px] font-semibold text-text-muted uppercase">Active Contributors</span>
            <div className="text-xl font-black text-text-primary mt-1">{summary?.totalActiveMembers || 0}</div>
            <span className="text-[10px] text-emerald-600 font-semibold">100% Digital Accountability</span>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-text-primary">Administrative & Financial Audit Trail</h3>
            <p className="text-xs text-text-secondary">
              Immutable activity log tracking every member approval, dues generation, payment verification, and expense entry.
            </p>
          </div>
          <span className="text-xs font-semibold text-text-muted">{auditLogs.length} events logged</span>
        </div>

        <div className="rounded-2xl border border-border overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-xs text-text-muted">Loading audit records...</div>
          ) : auditLogs.length === 0 ? (
            <div className="py-16 text-center text-xs text-text-muted">No audit events recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                    <th className="p-3.5 font-semibold">Action</th>
                    <th className="p-3.5 font-semibold">User</th>
                    <th className="p-3.5 font-semibold">Entity Type</th>
                    <th className="p-3.5 font-semibold">Timestamp</th>
                    <th className="p-3.5 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-subtle/40 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono text-[11px] font-bold text-primary">
                          {log.action}
                        </span>
                      </td>

                      <td className="p-3.5 font-semibold text-text-primary">{log.user_id}</td>

                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface-subtle border border-border">
                          {log.entity_type}
                        </span>
                      </td>

                      <td className="p-3.5 text-text-muted">
                        {new Date(log.created_at).toLocaleString()}
                      </td>

                      <td className="p-3.5 text-text-secondary max-w-xs truncate font-mono text-[11px]">
                        {JSON.stringify(log.new_values || log.old_values || {})}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

