'use client';

import React, { useState } from 'react';
import { Mail, MapPin, Send, MessageSquare } from 'lucide-react';
import { Youtube } from './BrandIcons';
import { useToast } from './Toast';

export default function ContactSection() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast('Please fill out all required fields.', 'warning');
      return;
    }

    setLoading(true);
    // Simulate swift network dispatch
    await new Promise((res) => setTimeout(res, 800));
    setLoading(false);
    showToast('Thank you! Your message has been sent successfully.', 'success');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <section id="contact" className="py-24 border-t border-border bg-surface/30 relative overflow-hidden">
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Direct Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Let&apos;s Connect</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
              Get in touch with Bhatiya Parivar
            </h2>

            <p className="text-sm text-text-secondary leading-relaxed">
              Have inquiries regarding annual sammelan registration, event photo contributions, matrimonial announcements, or committee coordination? We are always here to connect.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4 p-4 rounded-2xl border border-border/80 bg-surface/80 shadow-xs hover:border-primary/40 hover:shadow-md transition-all duration-200">
                <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-primary flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-text-muted font-medium">Direct Committee Email</div>
                  <a
                    href="mailto:contact@dhruvbhatiya.com"
                    className="text-sm font-bold text-text-primary hover:text-primary transition-colors"
                  >
                    contact@dhruvbhatiya.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl border border-border/80 bg-surface/80 shadow-xs hover:border-rose-500/40 hover:shadow-md transition-all duration-200">
                <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                  <Youtube className="w-5 h-5 fill-rose-500" />
                </div>
                <div>
                  <div className="text-xs text-text-muted font-medium">YouTube Channel & Media</div>
                  <div className="text-sm font-bold text-text-primary">
                    Bhatiya Parivar Media Hub
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl border border-border/80 bg-surface/80 shadow-xs hover:border-amber-500/40 hover:shadow-md transition-all duration-200">
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-text-muted font-medium">Headquarters & Sammelan Zone</div>
                  <div className="text-sm font-bold text-text-primary">
                    Gujarat, India (Parivar Worldwide)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-10 rounded-3xl border border-border/80 bg-surface shadow-xl relative overflow-hidden backdrop-blur-md">
              <h3 className="text-2xl font-black text-text-primary tracking-tight mb-2">
                Send a Message
              </h3>
              <p className="text-xs text-text-secondary mb-6">
                Fill in the details below and our team will get back to you promptly.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary">
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Bhatiya"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/80 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm transition-all shadow-2xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/80 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm transition-all shadow-2xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Subject
                  </label>
                  <input
                    type="text"
                    placeholder="Sammelan Inquiry, Gallery Addition, Suggestion..."
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/80 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm transition-all shadow-2xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary">
                    Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Share your message or request with the community committee..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/80 text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm transition-all resize-none shadow-2xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-white bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 hover:from-orange-700 hover:via-amber-700 hover:to-rose-700 shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
