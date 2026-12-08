"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { SlideTabs } from "../ui/SlideTabs";
import { formatDate } from "@/lib/utils";
import { Wrench, Plus, MessageSquare, Sparkles, Camera } from "lucide-react";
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
}

export default function ComplaintsHubSection({
  complaints,
  role,
  onAddComplaint,
  onUpdateStatus,
}: ComplaintsProps) {
  const [filter, setFilter] = useState<string>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [category, setCategory] = useState("Water Supply / Bathroom");
  const [priority, setPriority] = useState<"Normal" | "High" | "Urgent">("Normal");
  const [desc, setDesc] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#f59e0b]/40 bg-[#fef3c7] text-[#92400e] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
            <Wrench className="w-3.5 h-3.5" /> शिकायत और मदद बॉक्स
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1c1b18]">
            कोई समस्या है? यहाँ लिखें।
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6a61] mt-1">
            पानी, बिजली, Wi-Fi या खाने की शिकायत सीधा Owner को भेजें — कॉल करने की ज़रूरत नहीं।
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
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
                    <span className="text-[10px] font-mono font-bold text-[#1c1b18] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#f2efe9] border border-[rgba(28,27,24,0.1)]">
                      {item.category}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                        item.status === "Open"
                          ? "bg-[#d95338]/12 text-[#b83b22] border-[#d95338]/30"
                          : item.status === "In Progress"
                          ? "bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/40"
                          : "bg-[#eef3ee] text-[#3f5841] border-[#7d947e]/45"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#1c1b18] leading-relaxed mb-3">
                    {item.description}
                  </p>

                  {item.photoUrl && (
                    <div className="mb-3 rounded-2xl overflow-hidden border border-[rgba(28,27,24,0.1)] bg-[#f2efe9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photoUrl}
                        alt="Complaint issue"
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  )}

                  {item.ownerNote && (
                    <div className="p-3 rounded-2xl bg-[#f2efe9] border border-[rgba(28,27,24,0.08)] text-xs text-[#1c1b18] flex items-start gap-2 mb-4">
                      <MessageSquare className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#d95338]" />
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#6e6a61] block">
                          Owner Reply
                        </span>
                        <span>{item.ownerNote}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-[#6e6a61] pt-3.5 border-t border-[rgba(28,27,24,0.08)]">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#d95338] flex items-center justify-center text-[10px] font-extrabold text-white">
                      {getInitials(item.tenantName)}
                    </div>
                    <div className="leading-tight">
                      <span className="text-[#1c1b18] font-bold block text-[11px]">
                        {item.tenantName}
                      </span>
                      <span className="text-[10px] text-[#6e6a61]">{item.room}</span>
                    </div>
                  </div>
                  <span
                    className="font-mono text-[11px] text-[#6e6a61]"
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

      {/* New Complaint Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <h3 className="text-lg font-extrabold text-[#1c1b18] mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#d95338]" /> Drop a Maintenance Ticket
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-mono font-semibold text-[#6e6a61] block mb-1.5">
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
                <label className="text-xs font-mono font-semibold text-[#6e6a61] block mb-1.5">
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
                  <label className="text-xs font-mono font-semibold text-[#6e6a61] block mb-1.5">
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
                  <label className="text-xs font-mono font-semibold text-[#6e6a61] block mb-1.5">
                    URGENCY
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2.5 editorial-input text-xs"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">🚨 Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold text-[#6e6a61] block mb-1.5">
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

              <label className="flex items-center justify-center gap-2 border border-dashed border-[rgba(28,27,24,0.2)] hover:border-[#d95338] rounded-xl p-3 text-xs text-[#6e6a61] bg-[#f2efe9] cursor-pointer transition-colors">
                <Camera className="w-4 h-4 text-[#d95338]" />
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
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61] hover:text-[#1c1b18]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-colors"
                >
                  {submitting ? "भेजा जा रहा है..." : "शिकायत भेजें ✓"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Ticket Details & Resolution Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold text-[#d95338] uppercase">
                {selectedComplaint.category}
              </span>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="w-7 h-7 rounded-full bg-[#f2efe9] text-[#6e6a61] hover:text-[#1c1b18] text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-[#1c1b18] mb-4 bg-[#f2efe9] p-4 rounded-2xl border border-[rgba(28,27,24,0.08)]">
              {selectedComplaint.description}
            </p>

            {selectedComplaint.photoUrl && (
              <div className="mb-4 rounded-2xl overflow-hidden border border-[rgba(28,27,24,0.1)] bg-[#f2efe9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedComplaint.photoUrl}
                  alt="Complaint photo"
                  className="w-full max-h-60 object-contain"
                />
              </div>
            )}

            {role === "admin" || role === "developer" ? (
              <div className="space-y-3 pt-3 border-t border-[rgba(28,27,24,0.08)]">
                <label className="text-[11px] font-mono uppercase text-[#6e6a61] block">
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
                          ? "bg-[#d95338] text-white border-[#d95338] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                          : "bg-[#f2efe9] border-[rgba(28,27,24,0.1)] text-[#6e6a61] hover:text-[#1c1b18]"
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
                <div className="text-xs text-[#1c1b18] bg-[#fef3c7] p-3.5 rounded-2xl border border-[#f59e0b]/40">
                  <strong>Owner Reply:</strong> {selectedComplaint.ownerNote}
                </div>
              )
            )}

            <button
              onClick={() => setSelectedComplaint(null)}
              className="w-full mt-5 py-2.5 rounded-full bg-[#f2efe9] hover:bg-[#e8e3da] border border-[rgba(28,27,24,0.1)] text-xs font-bold text-[#1c1b18] transition-colors"
            >
              Done
            </button>
          </motion.div>
        </div>
      )}
    </section>
  );
}
