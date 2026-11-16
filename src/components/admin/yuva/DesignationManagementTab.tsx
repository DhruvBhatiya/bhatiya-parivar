'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  MoveUp,
  MoveDown,
} from 'lucide-react';
import { Designation } from '@/types/yuva';
import { useToast } from '@/components/Toast';

export default function DesignationManagementTab() {
  const { showToast } = useToast();
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [loading, setLoading] = useState(true);

  // Add state
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newOrder, setNewOrder] = useState<number>(1);
  const [showAddForm, setShowAddForm] = useState(false);

  // Edit state
  const [editingDesig, setEditingDesig] = useState<Designation | null>(null);

  useEffect(() => {
    loadDesignations();
  }, []);

  async function loadDesignations() {
    setLoading(true);
    try {
      const res = await fetch('/api/yuva/designations');
      const data = await res.json();
      if (data.designations) {
        setDesignations(data.designations);
        setNewOrder(data.designations.length + 1);
      }
    } catch {
      showToast('Error loading designations', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) {
      showToast('Designation name is required', 'warning');
      return;
    }

    try {
      const res = await fetch('/api/yuva/designations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          description: newDesc,
          display_order: Number(newOrder),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Designation created successfully', 'success');
        setNewName('');
        setNewDesc('');
        setShowAddForm(false);
        loadDesignations();
      } else {
        showToast(data.error || 'Failed to add designation', 'error');
      }
    } catch {
      showToast('Network error adding designation', 'error');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDesig) return;

    try {
      const res = await fetch('/api/yuva/designations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingDesig.id,
          name: editingDesig.name,
          description: editingDesig.description,
          display_order: Number(editingDesig.display_order),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Designation updated', 'success');
        setEditingDesig(null);
        loadDesignations();
      } else {
        showToast(data.error || 'Failed to update designation', 'error');
      }
    } catch {
      showToast('Network error updating designation', 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove the designation "${name}"?`)) return;

    try {
      const res = await fetch(`/api/yuva/designations?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Designation removed', 'success');
        loadDesignations();
      } else {
        showToast(data.error || 'Failed to delete designation', 'error');
      }
    } catch {
      showToast('Network error deleting designation', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-border bg-surface shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-text-primary">Yuva Committee Designations</h2>
          <p className="text-xs text-text-secondary">
            Manage official office bearer roles, titles, and display hierarchies.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-all shrink-0"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAddForm ? 'Close Form' : 'Add Designation'}</span>
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="p-6 rounded-3xl border border-primary/30 bg-primary/5 shadow-xs space-y-4 animate-in fade-in text-xs"
        >
          <div className="font-bold text-sm text-text-primary flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            <span>Create New Committee Designation</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-text-secondary">Designation Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Sports Coordinator"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-text-secondary">Display Priority (Order)</label>
              <input
                type="number"
                min={1}
                value={newOrder}
                onChange={(e) => setNewOrder(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>

            <div className="space-y-1 sm:col-span-3">
              <label className="font-semibold text-text-secondary">Role Description & Responsibilities</label>
              <textarea
                rows={2}
                placeholder="Explain the committee role..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs"
            >
              Save Designation
            </button>
          </div>
        </form>
      )}

      {/* Designations Listing */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading designations...</div>
        ) : designations.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted">No designations configured.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold w-20">Order</th>
                  <th className="p-4 font-semibold">Designation Title</th>
                  <th className="p-4 font-semibold">Role Scope</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {designations.map((d) => (
                  <tr key={d.id} className="hover:bg-surface-subtle/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-primary">#{d.display_order}</td>
                    <td className="p-4 font-bold text-text-primary text-sm">{d.name}</td>
                    <td className="p-4 text-text-secondary leading-relaxed max-w-md">
                      {d.description || 'General youth committee office bearer role.'}
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      <button
                        onClick={() => setEditingDesig(d)}
                        className="p-1.5 rounded-lg border border-border hover:bg-surface-subtle text-primary"
                        title="Edit Designation"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id, d.name)}
                        className="p-1.5 rounded-lg border border-rose-500/20 text-rose-600 hover:bg-rose-500/10"
                        title="Delete Designation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingDesig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-md w-full p-6 rounded-3xl border border-border bg-surface shadow-2xl space-y-4 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-text-primary">Edit Designation</h3>
              <button
                onClick={() => setEditingDesig(null)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Designation Name</label>
                <input
                  type="text"
                  required
                  value={editingDesig.name}
                  onChange={(e) => setEditingDesig({ ...editingDesig, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Display Priority (Order)</label>
                <input
                  type="number"
                  min={1}
                  value={editingDesig.display_order}
                  onChange={(e) => setEditingDesig({ ...editingDesig, display_order: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Responsibilities / Description</label>
                <textarea
                  rows={3}
                  value={editingDesig.description || ''}
                  onChange={(e) => setEditingDesig({ ...editingDesig, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditingDesig(null)}
                  className="px-4 py-2 rounded-xl font-semibold border border-border bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white bg-primary hover:bg-primary-hover shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Update Designation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

