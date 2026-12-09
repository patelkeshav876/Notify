"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import AnimatedIcon from "../ui/AnimatedIcon";
import SuvicharBlackboard from "../ui/SuvicharBlackboard";
import { formatDate } from "@/lib/utils";
import { Megaphone, Plus, Trash2, X } from "lucide-react";
import type { UserRole } from "@/lib/dbSync";

export interface Notice {
  id: string;
  title: string;
  message: string;
  postedAt: string;
  priority: "Important" | "General";
}

interface NoticeProps {
  notices: Notice[];
  role: UserRole;
  onAddNotice: (title: string, message: string, priority: Notice["priority"]) => void;
  onDeleteNotice?: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

export default function NoticeTickerSection({
  notices,
  role,
  onAddNotice,
  onDeleteNotice,
}: NoticeProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<Notice["priority"]>("General");

  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isAdmin = role === "admin" || role === "developer";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    onAddNotice(title, message, priority);
    setTitle("");
    setMessage("");
    setIsModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDeleteNotice || !isAdmin) return;
    setDeleteError("");
    setDeleting(true);
    const res = await onDeleteNotice(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setDeleteTarget(null);
    } else {
      setDeleteError(res.error || "Failed to delete notice.");
    }
  };

  return (
    <section id="notices" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
        <div className="flex items-start gap-3">
          <AnimatedIcon
            name="noticeBroadcast"
            size={44}
            trigger="hover"
            rounded="rounded-2xl"
            className="hidden sm:inline-flex mt-1"
          />
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#f59e0b]/40 bg-[var(--gold-bg)] text-[var(--gold-ink)] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
              <Megaphone className="w-3.5 h-3.5" /> सभी के लिए सूचना
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink-primary)]">
              ज़रूरी सूचना (Notices)।
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
              टंकी सफाई, गेट टाइमिंग या बिल्डिंग की ज़रूरी जानकारी सबको एक साथ भेजें।
            </p>
          </div>
        </div>

        {isAdmin && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" /> नई सूचना भेजें
          </motion.button>
        )}
      </div>

      {/* Society Style Daily Suvichar Chalkboard */}
      <SuvicharBlackboard isAdmin={isAdmin} />

      {notices.length === 0 ? (
        <div className="p-8 rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface)] shadow-[var(--shadow-card)] flex flex-col items-center justify-center text-center gap-3">
          <AnimatedIcon name="megaphone" size={44} surface="clean" trigger="hover" />
          <div className="text-sm font-bold text-[var(--ink-primary)]">अभी कोई सूचना नहीं है</div>
          <p className="text-xs text-[var(--ink-muted)] max-w-sm">
            नई सूचना या घोषणा पोस्ट करने पर सभी मेंबर्स को यहाँ दिखेगी।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notices.map((n) => (
            <AceternityCard
              key={n.id}
              glowColor={
                n.priority === "Important"
                  ? "rgba(245, 158, 11, 0.1)"
                  : "rgba(125, 148, 126, 0.1)"
              }
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-extrabold text-[var(--ink-primary)] flex items-center gap-2.5">
                    {n.priority === "Important" ? (
                      <AnimatedIcon
                        name="noticeBroadcast"
                        size={30}
                        trigger="hover"
                        rounded="rounded-xl"
                      />
                    ) : (
                      <AnimatedIcon
                        name="megaphone"
                        size={26}
                        surface="clean"
                        trigger="hover"
                      />
                    )}
                    <span>{n.title}</span>
                  </h3>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                      n.priority === "Important"
                        ? "bg-[var(--gold-bg)] text-[var(--gold-ink)] border-[#f59e0b]/45"
                        : "bg-[var(--surface-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]"
                    }`}
                  >
                    {n.priority}
                  </span>
                  {isAdmin && onDeleteNotice && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTarget(n);
                      }}
                      title="Delete notice"
                      aria-label="Delete notice"
                      className="p-1.5 rounded-full bg-[var(--surface-subtle)] hover:bg-[var(--danger-bg)] text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] border border-[var(--border-hairline)] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink-primary)]/90 leading-relaxed mb-4">
                {n.message}
              </p>
            </div>
            <div
              className="text-[11px] font-mono text-[var(--ink-muted)] pt-3 border-t border-[var(--border-hairline)]"
              suppressHydrationWarning
            >
              Posted {formatDate(n.postedAt)}
            </div>
          </AceternityCard>
          ))}
        </div>
      )}

      {/* Add Notice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
          >
            <h3 className="text-base font-extrabold text-[var(--ink-primary)] mb-4">
              Post Community Notice
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                  TITLE
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Overhead Tank Cleaning"
                  required
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                  PRIORITY
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Notice["priority"])}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                >
                  <option value="General">General</option>
                  <option value="Important">⚠️ Important / Urgent</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                  MESSAGE
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  placeholder="Notice details for tenants..."
                  required
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                >
                  Broadcast
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Notice Confirmation Dialog (Admin / Developer only) */}
      {isAdmin && deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[var(--danger-bg)] border border-[var(--accent-terracotta)]/30 flex items-center justify-center text-[var(--danger-ink)]">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                    Delete Notice?
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Are you sure you want to delete this notice?
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-xs mb-4">
              <div className="font-bold text-[var(--ink-primary)] mb-0.5">
                {deleteTarget.title}
              </div>
              <div className="text-[var(--ink-muted)] line-clamp-2">
                {deleteTarget.message}
              </div>
            </div>

            {deleteError && (
              <div className="mb-3 p-2.5 rounded-xl bg-[var(--danger-bg)] border border-[var(--accent-terracotta)]/35 text-xs font-semibold text-[var(--danger-ink)]">
                {deleteError}
              </div>
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-bold text-[var(--ink-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] disabled:opacity-60 text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] inline-flex items-center justify-center gap-2"
              >
                {deleting && (
                  <AnimatedIcon name="loading" size={18} trigger="always" rounded="rounded-md" />
                )}
                <span>{deleting ? "Deleting..." : "Yes, Delete"}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
