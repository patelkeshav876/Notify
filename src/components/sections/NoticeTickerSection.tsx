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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#f59e0b]/40 bg-[#fef3c7] text-[#92400e] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
            <Megaphone className="w-3.5 h-3.5" /> सभी के लिए सूचना
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1c1b18]">
            ज़रूरी सूचना (Notices)।
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6a61] mt-1">
            टंकी सफाई, गेट टाइमिंग या बिल्डिंग की ज़रूरी जानकारी सबको एक साथ भेजें।
          </p>
        </div>

        {(role === "admin" || role === "developer") && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" /> नई सूचना भेजें
          </motion.button>
        )}
      </div>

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
                <h3 className="text-base font-extrabold text-[#1c1b18] flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#fef3c7] border border-[#f59e0b]/35 flex items-center justify-center">
                    <Bell className="w-3.5 h-3.5 text-[#d95338]" />
                  </div>
                  {n.title}
                </h3>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                    n.priority === "Important"
                      ? "bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/45"
                      : "bg-[#f2efe9] text-[#6e6a61] border-[rgba(28,27,24,0.1)]"
                  }`}
                >
                  {n.priority}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#1c1b18]/85 leading-relaxed mb-4">
                {n.message}
              </p>
            </div>
            <div
              className="text-[11px] font-mono text-[#6e6a61] pt-3 border-t border-[rgba(28,27,24,0.08)]"
              suppressHydrationWarning
            >
              Posted {formatDate(n.postedAt)}
            </div>
          </AceternityCard>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <h3 className="text-base font-extrabold text-[#1c1b18] mb-4">
              Post Community Notice
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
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
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                  PRIORITY
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                >
                  <option value="General">General</option>
                  <option value="Important">⚠️ Important / Urgent</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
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
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61] hover:text-[#1c1b18]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
