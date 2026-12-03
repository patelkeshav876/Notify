"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { formatDate } from "@/lib/utils";
import { Megaphone, Plus, Bell } from "lucide-react";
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
}

export default function NoticeTickerSection({ notices, role, onAddNotice }: NoticeProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<Notice["priority"]>("General");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    onAddNotice(title, message, priority);
    setTitle("");
    setMessage("");
    setIsModalOpen(false);
  };

  return (
    <section id="notices" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-violet-400/20 bg-violet-500/10 text-violet-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-2.5">
            <Megaphone className="w-3.5 h-3.5" /> Sabhi Ke Liye Soochna
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Zaroori Soochna (Notices).
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tanki safai, gate timing ya building ki zaroori jankari sabko ek saath bhejein.
          </p>
        </div>

        {(role === "admin" || role === "developer") && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.2)] transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" /> Nayi Soochna Bhejein
          </motion.button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notices.map((n) => (
          <AceternityCard
            key={n.id}
            glowColor={
              n.priority === "Important"
                ? "rgba(251, 191, 36, 0.16)"
                : "rgba(139, 92, 246, 0.16)"
            }
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-violet-500/15 border border-violet-400/30 flex items-center justify-center">
                    <Bell className="w-3.5 h-3.5 text-violet-300" />
                  </div>
                  {n.title}
                </h3>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                    n.priority === "Important"
                      ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                      : "bg-white/[0.04] text-slate-400 border-white/[0.08]"
                  }`}
                >
                  {n.priority}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                {n.message}
              </p>
            </div>
            <div
              className="text-[11px] font-mono text-slate-500 pt-3 border-t border-white/[0.06]"
              suppressHydrationWarning
            >
              Posted {formatDate(n.postedAt)}
            </div>
          </AceternityCard>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-white mb-4">
              Post Community Notice
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  TITLE
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Overhead Tank Cleaning"
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  PRIORITY
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="General">General</option>
                  <option value="Important">⚠️ Important / Urgent</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  MESSAGE
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  placeholder="Notice details for tenants..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-white/[0.1] text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold"
                >
                  Broadcast
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </section>
  );
}
