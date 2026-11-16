'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  Search,
  Filter,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Calendar,
  X,
  Save,
  Download,
} from 'lucide-react';
import { Expense } from '@/types/yuva';
import { useToast } from '@/components/Toast';

const CATEGORIES = [
  'Event Expenses',
  'Social Activities',
  'Food & Refreshments',
  'Transportation',
  'Decorations',
  'Other Expenses',
];

export default function ExpensesManagementTab() {
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Expense State
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState<number>(0);
  const [expenseDate, setExpenseDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paidTo, setPaidTo] = useState('');
  const [recordedBy, setRecordedBy] = useState('Hardik Bhatiya (Treasurer)');
  const [approvedBy, setApprovedBy] = useState('Bhavesh Bhatiya (President)');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setExpenseDate(new Date().toISOString().split('T')[0]);
    loadExpenses();
  }, []);

  async function loadExpenses() {
    setLoading(true);
    try {
      const res = await fetch('/api/yuva/expenses');
      const data = await res.json();
      if (data.expenses) {
        setExpenses(data.expenses);
      }
    } catch {
      showToast('Error loading expenses', 'error');
    } finally {
      setLoading(false);
    }
  }

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !paidTo) {
      showToast('Title, amount, and paid to are required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/yuva/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          amount: Number(amount),
          expense_date: expenseDate,
          payment_method: paymentMethod,
          paid_to: paidTo,
          recorded_by: recordedBy,
          approved_by: approvedBy,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Expense recorded successfully', 'success');
        setShowAddModal(false);
        setTitle('');
        setDescription('');
        setAmount(0);
        setPaidTo('');
        loadExpenses();
      } else {
        showToast(data.error || 'Failed to record expense', 'error');
      }
    } catch {
      showToast('Network error recording expense', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchSearch =
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.paid_to.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === 'ALL' || e.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [expenses, searchQuery, selectedCategory]);

  const totalExpenseAmount = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner & Total */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-border bg-surface shadow-xs">
        <div>
          <span className="text-xs font-semibold text-text-muted uppercase">Audited Committee Outflows</span>
          <h2 className="text-2xl font-black text-rose-600">₹{totalExpenseAmount}</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Total verified expenditures across {filteredExpenses.length} entries
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary-hover shadow-xs transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Expense</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-3xl border border-border bg-surface shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search expense title or vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-text-muted" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-surface-subtle text-xs text-text-primary"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="rounded-3xl border border-border bg-surface overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-text-muted">Loading expenses...</div>
        ) : filteredExpenses.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted">No expenses found matching filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50 text-text-muted uppercase text-[10px]">
                  <th className="p-4 font-semibold">Expense Title</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Amount</th>
                  <th className="p-4 font-semibold">Paid To (Vendor)</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Payment Mode</th>
                  <th className="p-4 font-semibold">Approved By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-surface-subtle/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-text-primary">{exp.title}</div>
                      {exp.description && (
                        <p className="text-[11px] text-text-secondary mt-0.5 line-clamp-1">
                          {exp.description}
                        </p>
                      )}
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-surface-subtle border border-border text-text-primary">
                        {exp.category}
                      </span>
                    </td>

                    <td className="p-4 font-black text-rose-600 text-sm">₹{exp.amount}</td>

                    <td className="p-4 text-text-primary font-semibold">{exp.paid_to}</td>

                    <td className="p-4 text-text-muted">{exp.expense_date}</td>

                    <td className="p-4 text-text-secondary">{exp.payment_method}</td>

                    <td className="p-4 text-emerald-600 font-semibold text-[11px]">
                      {exp.approved_by || 'President'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-lg w-full p-6 sm:p-8 rounded-3xl border border-border bg-surface shadow-2xl space-y-4 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-text-primary">Record Committee Expense</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl border border-border text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3">
              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Expense Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cricket tournament trophies & refreshments"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Amount (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Expense Date *</label>
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-text-secondary">Payment Mode</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                  >
                    <option value="UPI">UPI</option>
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CHEQUE">Cheque</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Paid To (Vendor / Recipient) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Somnath Sports & Catering"
                  value={paidTo}
                  onChange={(e) => setPaidTo(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-text-secondary">Description / Remarks</label>
                <textarea
                  rows={2}
                  placeholder="Purpose and breakdown of expense..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface-subtle text-text-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl font-semibold border border-border bg-surface hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-primary hover:bg-primary-hover shadow-xs"
                >
                  {submitting ? 'Recording...' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

