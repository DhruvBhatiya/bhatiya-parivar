'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import AdminAuthGate from '@/components/admin/family/AdminAuthGate';
import { ImportPreviewSummary, ImportExecutionResult } from '@/types/family';
import { useToast } from '@/components/Toast';

export default function BulkImportFamiliesPage() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [validating, setValidating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [preview, setPreview] = useState<ImportPreviewSummary | null>(null);
  const [existingFamilyMode, setExistingFamilyMode] = useState<'skip' | 'update'>('skip');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportExecutionResult | null>(null);

  const handleFileSelected = (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls') && !lower.endsWith('.csv')) {
      showToast('Please select an Excel (.xlsx) or CSV (.csv) file.', 'error');
      return;
    }
    setSelectedFile(file);
    setPreview(null);
    setResult(null);
  };

  const handleValidateFile = async () => {
    if (!selectedFile) {
      showToast('Please choose a file first.', 'error');
      return;
    }
    setValidating(true);
    setUploadProgress(25);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      setUploadProgress(60);

      const res = await fetch('/api/admin/families/import', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      setUploadProgress(100);

      if (res.ok && data.success && data.preview) {
        setPreview(data.preview);
        showToast(
          `Validated ${data.preview.totalRows} rows: ${data.preview.validRecords} valid, ${data.preview.invalidRecords} invalid, ${data.preview.duplicateRecords} duplicate.`,
          'success'
        );
      } else {
        showToast(data.error || 'Validation failed', 'error');
      }
    } catch {
      showToast('Network error validating file', 'error');
    } finally {
      setValidating(false);
    }
  };

  const handleDownloadErrorReport = () => {
    if (!preview) return;
    const errorRows = preview.rows.filter((r) => r.status !== 'VALID');
    if (errorRows.length === 0) {
      showToast('No errors or duplicates to export.', 'info');
      return;
    }

    const headers = [
      'Row Number',
      'Status',
      'Family ID',
      'Family Name',
      'Member Full Name',
      'Relationship',
      'Issues / Warnings',
    ];
    const lines = [
      headers.join(','),
      ...errorRows.map((r) => {
        const msg = [...r.errors, ...r.warnings].join('; ').replace(/"/g, '""');
        return [
          r.rowNumber,
          r.status,
          `"${r.family_code.replace(/"/g, '""')}"`,
          `"${r.family_name.replace(/"/g, '""')}"`,
          `"${r.member_full_name.replace(/"/g, '""')}"`,
          `"${r.relationship_to_head.replace(/"/g, '""')}"`,
          `"${msg}"`,
        ].join(',');
      }),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `family-import-errors-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmImport = async () => {
    if (!preview) return;
    setImporting(true);
    try {
      const res = await fetch('/api/admin/families/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CONFIRM',
          existingFamilyMode,
          rows: preview.rows,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.result) {
        setResult(data.result);
        setShowConfirmModal(false);
        showToast(
          `Imported ${data.result.familiesCreated} families and ${data.result.membersCreated} members!`,
          'success'
        );
      } else {
        showToast(data.error || 'Import failed', 'error');
      }
    } catch {
      showToast('Network error during import', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleCancelImport = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <AdminAuthGate>
      <div className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/families"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Family Registry</span>
          </Link>

          <a
            href="/api/admin/families/template"
            download="bhatiya-parivar-family-import-template.xlsx"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-hover text-xs font-bold text-text-primary shadow-xs"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Download Sample Excel Template (.xlsx)</span>
          </a>
        </div>

        {/* Header */}
        <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Bulk Import</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-text-primary">
            Import Families & Family Members
          </h1>
          <p className="text-xs text-text-secondary max-w-2xl">
            Upload an Excel (.xlsx) or CSV (.csv) file using the Bhatiya Parivar template. Rows
            sharing a Family ID (or matching new family details) are grouped automatically. Invalid
            or duplicate rows are flagged before anything is saved.
          </p>
        </div>

        {/* Upload Dropzone */}
        {!result && (
          <div className="p-6 rounded-3xl border border-border bg-surface shadow-xs space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileSelected(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 sm:p-10 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-colors ${
                dragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50 bg-surface-subtle'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelected(f);
                }}
                className="hidden"
              />
              <Upload className="w-9 h-9 text-primary mx-auto mb-3" />
              <p className="text-sm font-bold text-text-primary">
                {selectedFile
                  ? `Selected: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                  : 'Drag & drop your Excel (.xlsx) or CSV (.csv) file here'}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                or click to browse from your computer (max 10 MB)
              </p>
            </div>

            {validating && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-text-secondary">
                  <span>Validating records...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Dry-run validation runs first — nothing is saved until you confirm.</span>
              </div>

              <div className="flex items-center gap-2.5">
                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleCancelImport}
                    className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary hover:bg-surface-hover cursor-pointer"
                  >
                    Cancel Import
                  </button>
                )}
                <button
                  type="button"
                  disabled={!selectedFile || validating}
                  onClick={handleValidateFile}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${validating ? 'animate-spin' : ''}`} />
                  <span>{validating ? 'Validating...' : 'Validate File'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Import Preview */}
        {preview && !result && (
          <div className="space-y-5">
            {/* Preview Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: 'Total Rows', value: preview.totalRows, tone: 'text-text-primary' },
                { label: 'Total Families', value: preview.totalFamilies, tone: 'text-text-primary' },
                { label: 'New Families', value: preview.newFamilies, tone: 'text-primary' },
                { label: 'Existing Families', value: preview.existingFamilies, tone: 'text-sky-600' },
                { label: 'Total Members', value: preview.totalMembers, tone: 'text-text-primary' },
                { label: 'Valid Records', value: preview.validRecords, tone: 'text-emerald-600' },
                { label: 'Invalid Records', value: preview.invalidRecords, tone: 'text-rose-600' },
                { label: 'Duplicate Records', value: preview.duplicateRecords, tone: 'text-amber-600' },
                { label: 'New Members to Add', value: preview.newMembers, tone: 'text-emerald-600' },
              ].map((stat) => (
                <div key={stat.label} className="p-3.5 rounded-2xl border border-border bg-surface">
                  <p className="text-[11px] font-semibold text-text-secondary">{stat.label}</p>
                  <p className={`text-xl font-black mt-0.5 ${stat.tone}`}>{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Existing Family Conflict Mode + Action Bar */}
            <div className="p-5 rounded-2xl border border-border bg-surface flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-text-primary">
                  Existing Family Handling Policy
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="existingMode"
                      checked={existingFamilyMode === 'skip'}
                      onChange={() => setExistingFamilyMode('skip')}
                      className="text-primary focus:ring-primary"
                    />
                    <span>Skip overwriting existing family details (add new members only)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="existingMode"
                      checked={existingFamilyMode === 'update'}
                      onChange={() => setExistingFamilyMode('update')}
                      className="text-primary focus:ring-primary"
                    />
                    <span>Update existing family details from file</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {(preview.invalidRecords > 0 || preview.duplicateRecords > 0) && (
                  <button
                    type="button"
                    onClick={handleDownloadErrorReport}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/5 text-rose-700 text-xs font-bold hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Error Report</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCancelImport}
                  className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary hover:bg-surface-hover cursor-pointer"
                >
                  Cancel Import
                </button>

                <button
                  type="button"
                  disabled={preview.validRecords === 0}
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Import ({preview.validRecords} Valid)</span>
                </button>
              </div>
            </div>

            {/* Preview Table */}
            <div className="rounded-3xl border border-border bg-surface shadow-xs overflow-hidden">
              <div className="overflow-x-auto max-h-[480px]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-surface-subtle border-b border-border text-[11px] font-bold text-text-secondary uppercase">
                    <tr>
                      <th className="py-3 px-3">Row</th>
                      <th className="py-3 px-3">Validation</th>
                      <th className="py-3 px-3">Family ID</th>
                      <th className="py-3 px-3">Family Name</th>
                      <th className="py-3 px-3">Member Name</th>
                      <th className="py-3 px-3">Relationship</th>
                      <th className="py-3 px-3">DOB</th>
                      <th className="py-3 px-3">Messages</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {preview.rows.map((r) => {
                      const rowBg =
                        r.status === 'INVALID'
                          ? 'bg-rose-500/5'
                          : r.status === 'DUPLICATE'
                          ? 'bg-amber-500/5'
                          : '';
                      return (
                        <tr key={r.rowNumber} className={rowBg}>
                          <td className="py-2.5 px-3 font-mono text-text-muted">{r.rowNumber}</td>
                          <td className="py-2.5 px-3">
                            {r.status === 'VALID' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 font-bold text-[10px]">
                                <CheckCircle2 className="w-3 h-3" /> VALID
                              </span>
                            )}
                            {r.status === 'INVALID' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 font-bold text-[10px]">
                                <AlertCircle className="w-3 h-3" /> INVALID
                              </span>
                            )}
                            {r.status === 'DUPLICATE' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 font-bold text-[10px]">
                                <AlertTriangle className="w-3 h-3" /> DUPLICATE
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-primary">
                            {r.family_code || (
                              <span className="text-text-muted italic">Auto-generate</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-text-primary">
                            {r.family_name || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-text-primary">{r.member_full_name || '—'}</td>
                          <td className="py-2.5 px-3 text-text-secondary">
                            {r.relationship_to_head || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-text-secondary">{r.date_of_birth || '—'}</td>
                          <td className="py-2.5 px-3 text-[11px]">
                            {r.errors.length > 0 && (
                              <span className="text-rose-600 font-medium">
                                {r.errors.join(' ')}
                              </span>
                            )}
                            {r.warnings.length > 0 && (
                              <span className="text-amber-700 font-medium">
                                {' '}
                                {r.warnings.join(' ')}
                              </span>
                            )}
                            {r.errors.length === 0 && r.warnings.length === 0 && (
                              <span className="text-emerald-600">Ready</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Import Result Summary */}
        {result && (
          <div className="p-8 rounded-3xl border border-emerald-500/30 bg-surface shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-black text-text-primary">Import Completed</h2>
                <p className="text-xs text-text-secondary">
                  Valid records have been saved and Family IDs generated automatically.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
                <p className="text-[11px] text-text-secondary">Families Created</p>
                <p className="text-xl font-black text-primary">{result.familiesCreated}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
                <p className="text-[11px] text-text-secondary">Families Updated</p>
                <p className="text-xl font-black text-sky-600">{result.familiesUpdated}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
                <p className="text-[11px] text-text-secondary">Families Skipped</p>
                <p className="text-xl font-black text-text-secondary">{result.familiesSkipped}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
                <p className="text-[11px] text-text-secondary">Members Created</p>
                <p className="text-xl font-black text-emerald-600">{result.membersCreated}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
                <p className="text-[11px] text-text-secondary">Duplicates Skipped</p>
                <p className="text-xl font-black text-amber-600">{result.membersSkipped}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border">
                <p className="text-[11px] text-text-secondary">Invalid Rows Skipped</p>
                <p className="text-xl font-black text-rose-600">{result.errorsCount}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/admin/families"
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                View Family Registry
              </Link>
              <button
                type="button"
                onClick={handleCancelImport}
                className="px-4 py-2.5 rounded-xl border border-border bg-surface text-xs font-semibold text-text-primary hover:bg-surface-hover cursor-pointer"
              >
                Import Another File
              </button>
            </div>
          </div>
        )}

        {/* Confirm Bulk Import Dialog */}
        {showConfirmModal && preview && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-text-primary">Confirm Bulk Import</h3>
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="p-1 rounded-lg text-text-muted hover:text-text-primary cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                You are about to import <strong>{preview.validRecords}</strong> valid member records
                across <strong>{preview.newFamilies}</strong> new families and{' '}
                <strong>{preview.existingFamilies}</strong> existing families (existing family mode:{' '}
                <strong>{existingFamilyMode.toUpperCase()}</strong>). Invalid and duplicate rows
                will be skipped.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleConfirmImport}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {importing ? 'Importing...' : 'Proceed with Import'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminAuthGate>
  );
}
