"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { formatDate } from "@/lib/utils";
import {
  IndianRupee,
  Zap,
  Send,
  FileCheck,
  Check,
  Printer,
  Calendar,
  BellRing,
  SlidersHorizontal,
  X,
  Plus,
  Trash2,
} from "lucide-react";
import confetti from "canvas-confetti";
import type { AppUser, UserRole } from "@/lib/dbSync";

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  room: string;
  type: string;
  monthlyRent: number;
  dueDay: number;
  rentDueDate: string; // YYYY-MM-DD
  electricityDueDate: string; // YYYY-MM-DD
  electricityAmount?: number;
  prevMeterReading: number;
  currMeterReading: number;
  meterRate: number;
  paymentStatus: "Paid" | "Pending";
  lastPaymentDate?: string;
  idVerified: boolean;
}

interface RentProps {
  tenants: Tenant[];
  registeredUsers?: AppUser[];
  activePropertyId?: string;
  role: UserRole;
  currentUserName?: string;
  upiId?: string;
  onMarkPaid: (id: string) => void;
  onUpdateSchedule: (id: string, updates: Partial<Tenant>) => void;
  onPushReminder: (tenant: Tenant, totalBill: number) => void;
  onAddTenant: (tenant: Tenant) => void;
  onDeleteTenant: (id: string) => void;
  onRunDailyReminders: () => void;
}

export default function RentMeterSection({
  tenants,
  registeredUsers = [],
  activePropertyId,
  role,
  currentUserName,
  upiId = "owner@upi",
  onMarkPaid,
  onUpdateSchedule,
  onPushReminder,
  onAddTenant,
  onDeleteTenant,
  onRunDailyReminders,
}: RentProps) {
  const [activeReceipt, setActiveReceipt] = useState<Tenant | null>(null);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Edit Schedule Modal State
  const [editRentAmount, setEditRentAmount] = useState(0);
  const [editRentDate, setEditRentDate] = useState("");
  const [editElecAmount, setEditElecAmount] = useState(0);
  const [editElecDate, setEditElecDate] = useState("");

  // Add Tenant Modal State
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRoom, setNewRoom] = useState("");
  const [newType, setNewType] = useState("Student Hostel");
  const [newRent, setNewRent] = useState(6500);
  const [newRentDate, setNewRentDate] = useState("2026-12-05");

  const isAdmin = role === "admin" || role === "developer";

  // Privacy: if logged in as a Resident ('user') and their name matches a tenant record, show only their own card
  const visibleTenants =
    !isAdmin && currentUserName
      ? tenants.filter((t) =>
          t.name.toLowerCase().includes(currentUserName.toLowerCase().split(" ")[0])
        ).length > 0
        ? tenants.filter((t) =>
            t.name.toLowerCase().includes(currentUserName.toLowerCase().split(" ")[0])
          )
        : tenants
      : tenants;

  const openScheduleModal = (t: Tenant) => {
    const meterUnits = Math.max(0, t.currMeterReading - t.prevMeterReading);
    const calcElec =
      t.electricityAmount !== undefined
        ? t.electricityAmount
        : meterUnits * t.meterRate;

    setEditingTenant(t);
    setEditRentAmount(t.monthlyRent);
    setEditRentDate(t.rentDueDate || "2026-12-05");
    setEditElecAmount(calcElec);
    setEditElecDate(t.electricityDueDate || "2026-12-02");
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant) return;
    const dayFromDate = editRentDate
      ? parseInt(editRentDate.split("-")[2], 10) || editingTenant.dueDay
      : editingTenant.dueDay;

    onUpdateSchedule(editingTenant.id, {
      monthlyRent: Number(editRentAmount) || 0,
      rentDueDate: editRentDate,
      dueDay: dayFromDate,
      electricityAmount: Number(editElecAmount) || 0,
      electricityDueDate: editElecDate,
    });
    setEditingTenant(null);
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRoom) return;
    const dayFromDate = newRentDate ? parseInt(newRentDate.split("-")[2], 10) || 1 : 1;
    onAddTenant({
      id: "t-" + Date.now(),
      name: newName,
      phone: newPhone,
      room: newRoom,
      type: newType,
      monthlyRent: Number(newRent) || 0,
      dueDay: dayFromDate,
      rentDueDate: newRentDate,
      electricityDueDate: newRentDate,
      electricityAmount: 0,
      prevMeterReading: 0,
      currMeterReading: 0,
      meterRate: 9,
      paymentStatus: "Pending",
      idVerified: false,
    });
    setNewName("");
    setNewPhone("");
    setNewRoom("");
    setIsAddModalOpen(false);
  };

  const getElecBill = (t: Tenant) => {
    if (t.electricityAmount !== undefined) return t.electricityAmount;
    const units = Math.max(0, t.currMeterReading - t.prevMeterReading);
    return units * t.meterRate;
  };

  const totalPending = visibleTenants
    .filter((t) => t.paymentStatus === "Pending")
    .reduce((acc, t) => acc + t.monthlyRent + getElecBill(t), 0);

  const paidCount = visibleTenants.filter((t) => t.paymentStatus === "Paid").length;
  const progressPct =
    visibleTenants.length > 0
      ? Math.round((paidCount / visibleTenants.length) * 100)
      : 0;

  const handlePaid = (t: Tenant) => {
    onMarkPaid(t.id);
    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.65 },
    });
  };

  return (
    <section id="rent" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 text-emerald-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-2.5">
            <IndianRupee className="w-3.5 h-3.5" /> किराया और बिजली बिल
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            किराया, बिजली बिल और तारीख।
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Calendar से किराया और बिजली बिल की तारीख सेट करें और फ़ोन पर रिमाइंडर भेजें।
          </p>
        </div>

        {/* Summary Pill */}
        <div className="w-full md:w-auto p-4 rounded-3xl border border-white/[0.08] bg-[#0b0c12]/90 backdrop-blur-xl flex items-center justify-between md:justify-start gap-5">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              बाकी किराया
            </div>
            <div className="text-2xl font-black font-mono text-rose-400">
              ₹{totalPending.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="h-9 w-px bg-white/[0.08]" />
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              क्लियर
            </div>
            <div className="text-2xl font-black font-mono text-emerald-400">
              {paidCount}/{visibleTenants.length}
            </div>
          </div>
          <div className="hidden sm:block w-24">
            <div className="text-[10px] font-mono text-slate-400 mb-1 text-right">
              {progressPct}%
            </div>
            <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Admin Controls: Add Tenant + Run Daily Auto-Reminder */}
      {isAdmin && (
        <div className="flex flex-wrap gap-2.5 mb-6">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> नया किरायेदार जोड़ें
          </button>
          <button
            onClick={onRunDailyReminders}
            className="px-4 py-2 rounded-full bg-acid/15 border border-acid/40 text-acid hover:bg-acid/25 text-xs font-extrabold flex items-center gap-1.5"
          >
            <BellRing className="w-3.5 h-3.5" /> आज के Due अलर्ट भेजें
          </button>
        </div>
      )}

      {/* Registered App Logins (Guests who signed in via App / Google) */}
      {isAdmin && registeredUsers.length > 0 && (
        <div className="mb-6 p-4 rounded-3xl border border-cyan-400/20 bg-cyan-500/[0.04]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                📱 ऐप में लॉगिन किए हुए गेस्ट ({registeredUsers.length})
              </div>
              <p className="text-[11px] text-slate-400">
                जो भी नया गेस्ट ऐप में लॉगिन करेगा उसका नाम यहाँ दिखेगा।
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {registeredUsers
              .filter(
                (u) =>
                  !activePropertyId ||
                  !u.propertyId ||
                  u.propertyId === activePropertyId ||
                  u.propertyId === "default-property"
              )
              .map((u) => {
                const alreadyInRentList = tenants.some(
                  (t) =>
                    t.name.trim().toLowerCase() === u.name.trim().toLowerCase() ||
                    (u.phone && t.phone === u.phone)
                );
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#0b0c12]/80 border border-white/[0.08]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{u.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {u.email || u.phone || "Guest"}
                      </div>
                      <div className="text-[10px] text-cyan-300/80 font-mono truncate">
                        {u.room || "Room Pending"}
                      </div>
                    </div>
                    {!alreadyInRentList ? (
                      <button
                        onClick={() => {
                          setNewName(u.name);
                          setNewPhone(u.phone || "");
                          setNewRoom(u.room || "");
                          setIsAddModalOpen(true);
                        }}
                        className="shrink-0 px-2.5 py-1.5 rounded-full bg-white text-black text-[10px] font-extrabold hover:bg-slate-200"
                      >
                        + किराया कार्ड
                      </button>
                    ) : (
                      <span className="shrink-0 px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                        Added ✓
                      </span>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleTenants.map((t) => {
          const electricityBill = getElecBill(t);
          const totalBill = t.monthlyRent + electricityBill;
          const isPaid = t.paymentStatus === "Paid";

          const waMessage = encodeURIComponent(
            `Namaste ${t.name},\nFriendly reminder for ${t.room}.\n• Kiraya: ₹${t.monthlyRent} (Date: ${formatDate(
              t.rentDueDate
            )})\n` +
              (electricityBill > 0
                ? `• Bijli Bill: ₹${electricityBill} (Date: ${formatDate(
                    t.electricityDueDate
                  )})\n`
                : "") +
              `• Total Due: ₹${totalBill}\nPlease pay via UPI (${upiId}) and share screenshot. Thank you!`
          );
          const waUrl = `https://wa.me/${t.phone.replace(
            /[^0-9]/g,
            ""
          )}?text=${waMessage}`;

          return (
            <AceternityCard
              key={t.id}
              glowColor={
                isPaid ? "rgba(52, 211, 153, 0.14)" : "rgba(244, 63, 94, 0.14)"
              }
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                      {t.name}
                      {t.idVerified ? (
                        <span
                          className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]"
                          title="ID Verified"
                        >
                          ✓
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300">
                          ID बाकी
                        </span>
                      )}
                    </h3>
                    <span className="text-xs text-slate-400 block mt-0.5">
                      {t.room} • {t.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                        isPaid
                          ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                          : "bg-rose-500/10 text-rose-300 border-rose-500/30"
                      }`}
                    >
                      {isPaid ? "PAID" : `DUE ₹${totalBill.toLocaleString("en-IN")}`}
                    </span>
                    {isAdmin && (
                      <button
                        onClick={() => onDeleteTenant(t.id)}
                        className="p-1.5 rounded-full bg-white/[0.04] hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors"
                        title="किरायेदार हटाएं"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Calendar Due Date Pills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300"
                    suppressHydrationWarning
                  >
                    <Calendar className="w-3 h-3 text-cyan-400" /> किराया:{" "}
                    {formatDate(t.rentDueDate)}
                  </span>
                  {electricityBill > 0 && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-300"
                      suppressHydrationWarning
                    >
                      <Zap className="w-3 h-3" /> बिजली:{" "}
                      {formatDate(t.electricityDueDate)}
                    </span>
                  )}
                </div>

                {/* Breakdown */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs space-y-2 my-3">
                  <div className="flex justify-between text-slate-400">
                    <span>किराया</span>
                    <span className="font-mono text-slate-200">
                      ₹{t.monthlyRent.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {electricityBill > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Zap className="w-3 h-3" /> बिजली बिल
                      </span>
                      <span className="font-mono text-slate-200">
                        + ₹{electricityBill.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-white pt-2 border-t border-white/[0.06]">
                    <span>कुल रकम</span>
                    <span className="font-mono text-cyan-glow text-sm">
                      ₹{totalBill.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-2">
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openScheduleModal(t)}
                      className="flex-1 py-2 rounded-full border border-white/[0.1] hover:border-cyan-400/40 bg-white/[0.03] text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <SlidersHorizontal className="w-3 h-3 text-cyan-400" /> तारीख और बिल सेट करें
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onPushReminder(t, totalBill)}
                      className="px-3.5 py-2 rounded-full bg-acid/15 border border-acid/40 text-acid hover:bg-acid/25 text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all"
                      title="फ़ोन पर रिमाइंडर भेजें"
                    >
                      <BellRing className="w-3.5 h-3.5" /> अलर्ट
                    </motion.button>
                  </div>
                )}

                <div className="flex gap-2">
                  {t.phone && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all"
                    >
                      <Send className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  )}

                  {!isPaid && isAdmin ? (
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handlePaid(t)}
                      className="flex-1 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Paid मार्क करें
                    </motion.button>
                  ) : (
                    <button
                      onClick={() => setActiveReceipt(t)}
                      className="flex-1 py-2.5 rounded-full border border-white/[0.1] hover:border-white/25 bg-white/[0.04] text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <FileCheck className="w-3.5 h-3.5" /> रसीद देखें
                    </button>
                  )}
                </div>
              </div>
            </AceternityCard>
          );
        })}
      </div>

      {/* Add New Tenant Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white">
                नया किरायेदार / स्टूडेंट जोड़ें
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTenant} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    पूरा नाम
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. विकास कुमार"
                    className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    रूम / बेड नंबर
                  </label>
                  <input
                    type="text"
                    required
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    placeholder="e.g. Room 205"
                    className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    फ़ोन नंबर (WhatsApp)
                  </label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    कैटेगरी
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white"
                  >
                    <option value="Student Hostel">Student Hostel</option>
                    <option value="Family Rent">Family Rent</option>
                    <option value="Working PG">Working PG</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    महीने का किराया (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={newRent}
                    onChange={(e) => setNewRent(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    किराया तारीख
                  </label>
                  <input
                    type="date"
                    value={newRentDate}
                    onChange={(e) => setNewRentDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white [color-scheme:dark]"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-white/[0.1] text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-white text-black text-xs font-extrabold"
                >
                  जोड़ें ✓
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Owner Calendar & Bill Scheduler Modal */}
      {editingTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-cyan-400" /> तारीख और बिल सेट करें
                </h3>
                <p className="text-[11px] text-slate-400">
                  {editingTenant.name} • {editingTenant.room}
                </p>
              </div>
              <button
                onClick={() => setEditingTenant(null)}
                className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                    किराया रकम (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={editRentAmount}
                    onChange={(e) => setEditRentAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                    किराया तारीख
                  </label>
                  <input
                    type="date"
                    required
                    value={editRentDate}
                    onChange={(e) => setEditRentDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-white focus:outline-none focus:border-cyan-400 [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/[0.06]">
                <div>
                  <label className="text-[11px] font-mono text-amber-300 block mb-1.5">
                    बिजली बिल (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editElecAmount}
                    onChange={(e) => setEditElecAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm font-mono text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-amber-300 block mb-1.5">
                    बिजली बिल तारीख
                  </label>
                  <input
                    type="date"
                    value={editElecDate}
                    onChange={(e) => setEditElecDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-white focus:outline-none focus:border-amber-400 [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className="flex-1 py-2.5 rounded-full border border-white/[0.1] text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold"
                >
                  सेव करें ✓
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl text-center"
          >
            <div className="text-3xl mb-2">🧾</div>
            <h3 className="text-base font-extrabold text-white">
              किराया रसीद (Receipt)
            </h3>
            <p className="text-[11px] font-mono text-slate-400 mb-4">
              VERIFIED TRANSACTION
            </p>

            <div className="space-y-2.5 text-xs text-left bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06] mb-5">
              <div className="flex justify-between">
                <span className="text-slate-400">नाम</span>
                <span className="font-bold text-white">{activeReceipt.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">रूम</span>
                <span className="text-slate-200">{activeReceipt.room}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">कुल रकम</span>
                <span className="font-mono font-bold text-emerald-400">
                  ₹
                  {(
                    activeReceipt.monthlyRent + getElecBill(activeReceipt)
                  ).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className="font-mono text-emerald-400 font-bold">
                  PAID ✓
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-bold text-white flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> प्रिंट / PDF
              </button>
              <button
                onClick={() => setActiveReceipt(null)}
                className="flex-1 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
