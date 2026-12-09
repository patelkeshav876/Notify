"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { SlideTabs } from "../ui/SlideTabs";
import AnimatedIcon from "../ui/AnimatedIcon";
import { formatDate } from "@/lib/utils";
import { Wrench, Plus, MessageSquare, Sparkles, Camera, Trash2, X } from "lucide-react";
import type { UserRole } from "@/lib/dbSync";

export interface Complaint {
  id: string;
  tenantName: string;
  room: string;
  category: string;
  priority: "Normal" | "High" | "Urgent";
  description: string;
  photoUrl?: string;
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
  ownerNote?: string;
}

interface ComplaintsProps {
  complaints: Complaint[];
  role: UserRole;
  onAddComplaint: (
    c: Omit<Complaint, "id" | "createdAt" | "status">,
    photoFile?: File | null
  ) => Promise<void> | void;
  onUpdateStatus: (id: string, status: Complaint["status"], note: string) => void;
  onDeleteComplaint?: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

export default function ComplaintsHubSection({
  complaints,
  role,
  onAddComplaint,
  onUpdateStatus,
  onDeleteComplaint,
}: ComplaintsProps) {
  const [filter, setFilter] = useState<string>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Complaint | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [category, setCategory] = useState("Water Supply / Bathroom");
  const [priority, setPriority] = useState<"Normal" | "High" | "Urgent">("Normal");
  const [desc, setDesc] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = role === "admin" || role === "developer";

  const filtered = complaints.filter((c) => {
    if (filter === "All") return true;
    return c.status === filter;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !desc) return;
    setSubmitting(true);
    await onAddComplaint(
      {
        tenantName: name,
        room: room || "Room 101",
        category,
        priority,
        description: desc,
      },
      photoFile
    );
    setSubmitting(false);
    setName("");
    setDesc("");
    setPhotoFile(null);
    setIsModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDeleteComplaint || !isAdmin) return;
    setDeleteError("");
    setDeleting(true);
    const res = await onDeleteComplaint(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      if (selectedComplaint?.id === deleteTarget.id) {
        setSelectedComplaint(null);
      }
      setDeleteTarget(null);
    } else {
      setDeleteError(res.error || "Failed to delete complaint.");
    }
  };

  const getInitials = (fullName: string) =>
    fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <section id="complaints" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-7">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#f59e0b]/40 bg-[var(--gold-bg)] text-[var(--gold-ink)] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
            <Wrench className="w-3.5 h-3.5" /> शिकायत और मदद बॉक्स
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            कोई समस्या है? यहाँ लिखें।
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            पानी, बिजली, Wi-Fi या खाने की शिकायत सीधा Owner को भेजें — कॉल करने की ज़रूरत नहीं।
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" /> नई शिकायत लिखें
        </motion.button>
      </div>

      {/* Filter Tabs with Sliding Cursor */}
      <div className="flex items-center overflow-x-auto no-scrollbar pb-4 mb-5">
        <SlideTabs
          className="mx-0"
          tabs={["All", "Open", "In Progress", "Resolved"].map((f) => ({
            label: `${f} (${
              f === "All"
                ? complaints.length
                : complaints.filter((c) => c.status === f).length
            })`,
            active: filter === f,
            onClick: () => setFilter(f),
          }))}
        />
      </div>

      {/* Bento Grid */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface)] shadow-[var(--shadow-card)] text-center">
          <Wrench className="w-7 h-7 text-[var(--ink-muted)] mx-auto mb-2" />
          <div className="text-sm font-bold text-[var(--ink-primary)]">कोई शिकायत नहीं मिली</div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            चुने गए फ़िल्टर ({filter}) में अभी कोई टिकट नहीं है।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.22 }}
            >
              <AceternityCard
                glowColor={
                  item.priority === "Urgent"
                    ? "rgba(217, 83, 56, 0.1)"
                    : "rgba(245, 158, 11, 0.08)"
                }
                className="cursor-pointer h-full"
              >
                <div onClick={() => setSelectedComplaint(item)}>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-[10px] font-mono font-bold text-[var(--ink-primary)] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
                      {item.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                          item.status === "Open"
                            ? "bg-[var(--danger-bg)] text-[var(--danger-ink)] border-[var(--accent-terracotta)]/35"
                            : item.status === "In Progress"
                            ? "bg-[var(--gold-bg)] text-[var(--gold-ink)] border-[#f59e0b]/40"
                            : "bg-[var(--sage-bg)] text-[var(--sage-ink)] border-[var(--accent-sage)]/45"
                        }`}
                      >
                        {item.status}
                      </span>
                      {isAdmin && onDeleteComplaint && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteError("");
                            setDeleteTarget(item);
                          }}
                          title="Delete complaint"
                          aria-label="Delete complaint"
                          className="p-1.5 rounded-full bg-[var(--surface-subtle)] hover:bg-[var(--danger-bg)] text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] border border-[var(--border-hairline)] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-[var(--ink-primary)] leading-relaxed mb-3">
                    {item.description}
                  </p>

                  {item.photoUrl && (
                    <div className="mb-3 rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface-subtle)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photoUrl}
                        alt="Complaint issue"
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  )}

                  {item.ownerNote && (
                    <div className="p-3 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] flex items-start gap-2 mb-4">
                      <MessageSquare className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[var(--accent-terracotta)]" />
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[var(--ink-muted)] block">
                          Owner Reply
                        </span>
                        <span>{item.ownerNote}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pt-3.5 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-terracotta)] flex items-center justify-center text-[10px] font-extrabold text-white">
                      {getInitials(item.tenantName)}
                    </div>
                    <div className="leading-tight">
                      <span className="text-[var(--ink-primary)] font-bold block text-[11px]">
                        {item.tenantName}
                      </span>
                      <span className="text-[10px] text-[var(--ink-muted)]">{item.room}</span>
                    </div>
                  </div>
                  <span
                    className="font-mono text-[11px] text-[var(--ink-muted)]"
                    suppressHydrationWarning
                  >
                    {formatDate(item.createdAt)}
                  </span>
                </div>
              </AceternityCard>
            </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* New Complaint Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
          >
            <h3 className="text-lg font-extrabold text-[var(--ink-primary)] mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent-terracotta)]" /> Drop a Maintenance Ticket
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                  YOUR NAME
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  required
                  className="w-full px-3.5 py-2.5 editorial-input text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                  ROOM / BED / FLAT
                </label>
                <input
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="e.g. Hostel 201 - Bed A"
                  required
                  className="w-full px-3.5 py-2.5 editorial-input text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                    CATEGORY
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 editorial-input text-xs"
                  >
                    <option value="Water Supply / Bathroom">Water / Washroom</option>
                    <option value="Electricity / Fan / AC">Electricity / AC</option>
                    <option value="Wi-Fi & Internet">Wi-Fi & Internet</option>
                    <option value="Food / Mess Quality">Mess / Food</option>
                    <option value="Cleanliness & Washroom">Cleanliness</option>
                    <option value="Noise Disturbance">Noise</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                    URGENCY
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Complaint["priority"])}
                    className="w-full px-3 py-2.5 editorial-input text-xs"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">🚨 Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
                  समस्या लिखें (Problem Details)
                </label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="यहाँ लिखें कि क्या खराब है..."
                  rows={3}
                  required
                  className="w-full px-3.5 py-2.5 editorial-input text-sm"
                />
              </div>

              <label className="flex items-center justify-center gap-2 border border-dashed border-[var(--border-input)] hover:border-[var(--accent-terracotta)] rounded-xl p-3 text-xs text-[var(--ink-muted)] bg-[var(--surface-subtle)] cursor-pointer transition-colors">
                <Camera className="w-4 h-4 text-[var(--accent-terracotta)]" />
                <span>
                  {photoFile ? `Photo: ${photoFile.name}` : "समस्या की फ़ोटो लगाएं (Optional)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                />
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] disabled:opacity-75 text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-colors inline-flex items-center justify-center gap-2"
                >
                  {submitting && (
                    <AnimatedIcon name="loading" size={18} trigger="always" rounded="rounded-md" />
                  )}
                  <span>{submitting ? "भेजा जा रहा है..." : "शिकायत भेजें ✓"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Ticket Details & Resolution Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold text-[var(--accent-terracotta)] uppercase">
                {selectedComplaint.category}
              </span>
              <div className="flex items-center gap-1.5">
                {isAdmin && onDeleteComplaint && (
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setDeleteTarget(selectedComplaint);
                    }}
                    className="w-7 h-7 rounded-full bg-[var(--danger-bg)] text-[var(--danger-ink)] hover:opacity-80 flex items-center justify-center"
                    title="Delete complaint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] text-xs flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            </div>

            <p className="text-sm text-[var(--ink-primary)] mb-4 bg-[var(--surface-subtle)] p-4 rounded-2xl border border-[var(--border-hairline)]">
              {selectedComplaint.description}
            </p>

            {selectedComplaint.photoUrl && (
              <div className="mb-4 rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface-subtle)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedComplaint.photoUrl}
                  alt="Complaint photo"
                  className="w-full max-h-60 object-contain"
                />
              </div>
            )}

            {isAdmin ? (
              <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
                <label className="text-[11px] font-mono uppercase text-[var(--ink-muted)] block">
                  शिकायत का Status बदलें
                </label>
                <div className="flex gap-2">
                  {(["Open", "In Progress", "Resolved"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        onUpdateStatus(
                          selectedComplaint.id,
                          st,
                          selectedComplaint.ownerNote || ""
                        )
                      }
                      className={`flex-1 py-2 rounded-full text-xs font-bold border transition-all ${
                        selectedComplaint.status === st
                          ? "bg-[var(--accent-terracotta)] text-white border-[var(--accent-terracotta)] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                          : "bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Reply to resident (e.g. Plumber arriving at 4 PM)"
                  defaultValue={selectedComplaint.ownerNote || ""}
                  onBlur={(e) =>
                    onUpdateStatus(
                      selectedComplaint.id,
                      selectedComplaint.status,
                      e.target.value
                    )
                  }
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
            ) : (
              selectedComplaint.ownerNote && (
                <div className="text-xs text-[var(--ink-primary)] bg-[var(--gold-bg)] p-3.5 rounded-2xl border border-[#f59e0b]/40">
                  <strong>Owner Reply:</strong> {selectedComplaint.ownerNote}
                </div>
              )
            )}

            <button
              onClick={() => setSelectedComplaint(null)}
              className="w-full mt-5 py-2.5 rounded-full bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-hairline)] text-xs font-bold text-[var(--ink-primary)] transition-colors"
            >
              Done
            </button>
          </motion.div>
        </div>
      )}

      {/* Delete Complaint Confirmation Dialog (Admin / Developer only) */}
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
                    Delete Complaint?
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Are you sure you want to delete this complaint?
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
                {deleteTarget.tenantName} • {deleteTarget.room}
              </div>
              <div className="text-[var(--ink-muted)] line-clamp-2">
                {deleteTarget.description}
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
