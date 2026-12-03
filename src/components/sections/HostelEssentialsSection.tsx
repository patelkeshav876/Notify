"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { Utensils, DoorOpen, PhoneCall, Pencil, Plus, Check, X } from "lucide-react";
import type { EmergencyContact, LeaveRequest, MessMenu, UserRole } from "@/lib/dbSync";

interface HostelEssentialsProps {
  role: UserRole;
  currentUserName?: string;
  messMenu: MessMenu;
  emergencyContacts: EmergencyContact[];
  leaveRequests: LeaveRequest[];
  onSaveMessMenu: (menu: MessMenu) => void;
  onSaveEmergencyContacts: (contacts: EmergencyContact[]) => void;
  onAddLeaveRequest: (req: Omit<LeaveRequest, "id" | "status" | "createdAt">) => void;
  onApproveLeave: (id: string) => void;
}

export default function HostelEssentialsSection({
  role,
  currentUserName,
  messMenu,
  emergencyContacts,
  leaveRequests,
  onSaveMessMenu,
  onSaveEmergencyContacts,
  onAddLeaveRequest,
  onApproveLeave,
}: HostelEssentialsProps) {
  const [isEditingMenu, setIsEditingMenu] = useState(false);
  const [breakfast, setBreakfast] = useState(messMenu.breakfast);
  const [lunch, setLunch] = useState(messMenu.lunch);
  const [dinner, setDinner] = useState(messMenu.dinner);

  const [isEditingContacts, setIsEditingContacts] = useState(false);
  const [contactsForm, setContactsForm] = useState<EmergencyContact[]>(emergencyContacts);

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [studentName, setStudentName] = useState(currentUserName || "");
  const [room, setRoom] = useState("");
  const [leaveType, setLeaveType] = useState<LeaveRequest["leaveType"]>("Late Entry");
  const [reason, setReason] = useState("");
  const [returnTime, setReturnTime] = useState("");

  const isAdmin = role === "admin" || role === "developer";

  const handleMenuSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveMessMenu({ breakfast, lunch, dinner });
    setIsEditingMenu(false);
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !reason) return;
    onAddLeaveRequest({
      studentName,
      room: room || "Hostel",
      leaveType,
      reason,
      returnTime: returnTime || "Aaj Raat",
    });
    setReason("");
    setReturnTime("");
    setIsLeaveModalOpen(false);
  };

  return (
    <section id="hostel-life" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyan-400/20 bg-cyan-500/10 text-cyan-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-2.5">
          🍲 हॉस्टल की रोज़मर्रा सुविधाएं
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          खाने का मेन्यू, छुट्टी और ज़रूरी नंबर।
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          आज खाने में क्या है, लेट एंट्री/छुट्टी की जानकारी और इमरजेंसी नंबर — सब एक साथ।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Mess / Food Menu */}
        <AceternityCard glowColor="rgba(251, 191, 36, 0.14)">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">आज का मेन्यू</h3>
                  <p className="text-[11px] text-slate-400">Mess / Khana</p>
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={() => {
                    setBreakfast(messMenu.breakfast);
                    setLunch(messMenu.lunch);
                    setDinner(messMenu.dinner);
                    setIsEditingMenu(true);
                  }}
                  className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-amber-300"
                  title="मेन्यू बदलें"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-amber-300 block mb-0.5">
                  🌅 नाश्ता (Breakfast)
                </span>
                <span className="text-slate-200 font-medium">{messMenu.breakfast}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-emerald-300 block mb-0.5">
                  ☀️ दोपहर (Lunch)
                </span>
                <span className="text-slate-200 font-medium">{messMenu.lunch}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-violet-300 block mb-0.5">
                  🌙 रात (Dinner)
                </span>
                <span className="text-slate-200 font-medium">{messMenu.dinner}</span>
              </div>
            </div>
          </div>
        </AceternityCard>

        {/* 2. Leave / Late Entry Pass */}
        <AceternityCard glowColor="rgba(0, 240, 255, 0.14)">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                  <DoorOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">छुट्टी / लेट एंट्री</h3>
                  <p className="text-[11px] text-slate-400">Gate Pass</p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (currentUserName) setStudentName(currentUserName);
                  setIsLeaveModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-full bg-white text-black hover:bg-slate-200 text-[11px] font-extrabold flex items-center gap-1"
              >
                <Plus className="w-3 h-3 stroke-[2.5]" /> रिक्वेस्ट
              </button>
            </div>

            <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
              {leaveRequests.slice(0, 4).map((lr) => (
                <div
                  key={lr.id}
                  className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white">
                      {lr.studentName} ({lr.room})
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        lr.status === "Approved"
                          ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                          : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      {lr.status === "Approved" ? "Approved ✓" : "Pending"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    {lr.leaveType}: {lr.reason} ({lr.returnTime})
                  </p>
                  {isAdmin && lr.status !== "Approved" && (
                    <button
                      onClick={() => onApproveLeave(lr.id)}
                      className="mt-2 px-3 py-1 rounded-full bg-emerald-500 text-black text-[10px] font-extrabold flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Approve करें
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </AceternityCard>

        {/* 3. Emergency 1-Tap Contacts */}
        <AceternityCard glowColor="rgba(244, 63, 94, 0.14)">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-300">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">ज़रूरी नंबर</h3>
                  <p className="text-[11px] text-slate-400">1-Tap Call</p>
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={() => {
                    setContactsForm(emergencyContacts);
                    setIsEditingContacts(true);
                  }}
                  className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-rose-300"
                  title="नंबर बदलें"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-2 text-xs">
              {emergencyContacts.map((c) => (
                <a
                  key={c.label}
                  href={`tel:${c.phone}`}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] transition-colors"
                >
                  <span className="font-semibold text-slate-200">{c.label}</span>
                  <span className="font-mono text-[11px] text-cyan-300">
                    📞 {c.phone}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </AceternityCard>
      </div>

      {/* Edit Mess Menu Modal */}
      {isEditingMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white">आज का मेन्यू बदलें</h3>
              <button
                onClick={() => setIsEditingMenu(false)}
                className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleMenuSave} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono text-amber-300 block mb-1">
                  नाश्ता (Breakfast)
                </label>
                <input
                  type="text"
                  value={breakfast}
                  onChange={(e) => setBreakfast(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-emerald-300 block mb-1">
                  दोपहर (Lunch)
                </label>
                <input
                  type="text"
                  value={lunch}
                  onChange={(e) => setLunch(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-violet-300 block mb-1">
                  रात (Dinner)
                </label>
                <input
                  type="text"
                  value={dinner}
                  onChange={(e) => setDinner(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-white text-black text-xs font-extrabold"
              >
                मेन्यू सेव करें ✓
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Leave / Late Entry Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white">
                छुट्टी / लेट एंट्री रिक्वेस्ट
              </h3>
              <button
                onClick={() => setIsLeaveModalOpen(false)}
                className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleLeaveSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="आपका नाम"
                  className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                />
                <input
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="रूम नंबर"
                  className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                />
              </div>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveRequest["leaveType"])}
                className="w-full px-3 py-2 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white"
              >
                <option value="Late Entry">रात को देर से आऊँगा (Late Entry)</option>
                <option value="Home Leave">घर जा रहा हूँ (Home Leave)</option>
              </select>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="कारण (e.g. कोचिंग / ट्रेन लेट है)"
                className="w-full px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
              />
              <input
                type="text"
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                placeholder="कब लौटेंगे? (e.g. रात 11:30 PM)"
                className="w-full px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-white text-black text-xs font-extrabold"
              >
                Owner को भेजें ✓
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Emergency Contacts Modal */}
      {isEditingContacts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white">इमरजेंसी नंबर बदलें</h3>
              <button
                onClick={() => setIsEditingContacts(false)}
                className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSaveEmergencyContacts(contactsForm);
                setIsEditingContacts(false);
              }}
              className="space-y-3"
            >
              {contactsForm.map((c, idx) => (
                <div key={c.label}>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    {c.label}
                  </label>
                  <input
                    type="tel"
                    value={c.phone}
                    onChange={(e) => {
                      const next = [...contactsForm];
                      next[idx] = { ...next[idx], phone: e.target.value };
                      setContactsForm(next);
                    }}
                    className="w-full px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-white"
                  />
                </div>
              ))}
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-white text-black text-xs font-extrabold mt-2"
              >
                नंबर सेव करें ✓
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </section>
  );
}
