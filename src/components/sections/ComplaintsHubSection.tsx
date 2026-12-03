"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { SlideTabs } from "../ui/SlideTabs";
import { formatDate } from "@/lib/utils";
import { Wrench, Plus, MessageSquare, Sparkles } from "lucide-react";
import type { UserRole } from "@/lib/dbSync";

export interface Complaint {
  id: string;
  tenantName: string;
  room: string;
  category: string;
  priority: "Normal" | "High" | "Urgent";
  description: string;
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
  ownerNote?: string;
}

interface ComplaintsProps {
  complaints: Complaint[];
  role: UserRole;
  onAddComplaint: (c: Omit<Complaint, "id" | "createdAt" | "status">) => void;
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

  const filtered = complaints.filter((c) => {
    if (filter === "All") return true;
    return c.status === filter;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !desc) return;
    onAddComplaint({
      tenantName: name,
      room: room || "Room 101",
      category,
      priority,
      description: desc,
    });
    setName("");
    setDesc("");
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-400/20 bg-amber-500/10 text-amber-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-2.5">
            <Wrench className="w-3.5 h-3.5" /> Shikayat & Help Box
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Koi Problem Hai? Yahan Likhein.
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Paani, bijli, Wi-Fi ya khane ki shikayat seedha owner ko bhejein — call karne ki zaroorat nahi.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.2)] transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" /> Nayi Shikayat Likhein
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
                    ? "rgba(244, 63, 94, 0.18)"
                    : "rgba(0, 240, 255, 0.15)"
                }
                className="cursor-pointer h-full"
              >
                <div onClick={() => setSelectedComplaint(item)}>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/20">
                      {item.category}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                        item.status === "Open"
                          ? "bg-rose-500/10 text-rose-300 border-rose-500/30"
                          : item.status === "In Progress"
                          ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                          : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-100 leading-relaxed mb-4">
                    {item.description}
                  </p>

                  {item.ownerNote && (
                    <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.07] text-xs text-cyan-200 flex items-start gap-2 mb-4">
                      <MessageSquare className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-cyan-400" />
                      <div>
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">
                          Owner Reply
                        </span>
                        <span>{item.ownerNote}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-3.5 border-t border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-violet-500 flex items-center justify-center text-[10px] font-extrabold text-white">
                      {getInitials(item.tenantName)}
                    </div>
                    <div className="leading-tight">
                      <span className="text-slate-200 font-semibold block text-[11px]">
                        {item.tenantName}
                      </span>
                      <span className="text-[10px] text-slate-500">{item.room}</span>
                    </div>
                  </div>
                  <span
                    className="font-mono text-[11px] text-slate-500"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" /> Drop a Maintenance Ticket
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1.5">
                  YOUR NAME
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1.5">
                  ROOM / BED / FLAT
                </label>
                <input
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="e.g. Hostel 201 - Bed A"
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1.5">
                    CATEGORY
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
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
                  <label className="text-xs font-mono text-slate-400 block mb-1.5">
                    URGENCY
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">🚨 Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1.5">
                  WHAT&apos;S THE ISSUE?
                </label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Describe it briefly so the technician knows what to bring..."
                  rows={3}
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-white/[0.1] text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-white text-black text-xs font-extrabold hover:bg-slate-200 transition-colors"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Ticket Details & Resolution Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                {selectedComplaint.category}
              </span>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 hover:text-white text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-slate-200 mb-4 bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06]">
              {selectedComplaint.description}
            </p>

            {role === "admin" || role === "developer" ? (
              <div className="space-y-3 pt-3 border-t border-white/[0.06]">
                <label className="text-[11px] font-mono uppercase text-slate-400 block">
                  Shikayat Status Badlein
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
                          ? "bg-white text-black border-white"
                          : "border-white/[0.08] text-slate-400 hover:text-white"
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
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            ) : (
              selectedComplaint.ownerNote && (
                <div className="text-xs text-cyan-300 bg-cyan-500/10 p-3.5 rounded-2xl border border-cyan-400/20">
                  <strong>Owner Reply:</strong> {selectedComplaint.ownerNote}
                </div>
              )
            )}

            <button
              onClick={() => setSelectedComplaint(null)}
              className="w-full mt-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-bold text-white transition-colors"
            >
              Done
            </button>
          </motion.div>
        </div>
      )}
    </section>
  );
}
