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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#7d947e]/40 bg-[#eef3ee] text-[#3f5841] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
            <IndianRupee className="w-3.5 h-3.5" /> किराया और बिजली बिल
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1c1b18]">
            किराया, बिजली बिल और तारीख।
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6a61] mt-1">
            Calendar से किराया और बिजली बिल की तारीख सेट करें और फ़ोन पर रिमाइंडर भेजें।
          </p>
        </div>

        {/* Summary Pill */}
        <div className="w-full md:w-auto p-4 rounded-3xl border border-[rgba(28,27,24,0.1)] bg-[#ffffff] shadow-[0_4px_16px_rgba(28,27,24,0.05)] flex items-center justify-between md:justify-start gap-5">
          <div>
            <div className="text-[10px] font-mono uppercase text-[#6e6a61]">
              बाकी किराया
            </div>
            <div className="text-2xl font-black font-mono text-[#d95338]">
              ₹{totalPending.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="h-9 w-px bg-[rgba(28,27,24,0.1)]" />
          <div>
            <div className="text-[10px] font-mono uppercase text-[#6e6a61]">
              क्लियर
            </div>
            <div className="text-2xl font-black font-mono text-[#3f5841]">
              {paidCount}/{visibleTenants.length}
            </div>
          </div>
          <div className="hidden sm:block w-24">
            <div className="text-[10px] font-mono text-[#6e6a61] mb-1 text-right">
              {progressPct}%
            </div>
            <div className="h-2 rounded-full bg-[#f2efe9] overflow-hidden border border-[rgba(28,27,24,0.06)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7d947e] to-[#f59e0b] transition-all duration-500"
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
            className="px-4 py-2 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> नया किरायेदार जोड़ें
          </button>
          <button
            onClick={onRunDailyReminders}
            className="px-4 py-2 rounded-full bg-[#fef3c7] border border-[#f59e0b]/45 text-[#92400e] hover:bg-[#fde047]/60 text-xs font-extrabold flex items-center gap-1.5"
          >
            <BellRing className="w-3.5 h-3.5" /> आज के Due अलर्ट भेजें
          </button>
        </div>
      )}

      {/* Registered App Logins (Guests who signed in via App / Google) */}
      {isAdmin && registeredUsers.length > 0 && (
        <div className="mb-6 p-4 rounded-3xl border border-[rgba(28,27,24,0.1)] bg-[#ffffff] shadow-[0_4px_16px_rgba(28,27,24,0.05)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#92400e] font-bold">
                📱 ऐप में लॉगिन किए हुए गेस्ट ({registeredUsers.length})
              </div>
              <p className="text-[11px] text-[#6e6a61]">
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
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#f2efe9] border border-[rgba(28,27,24,0.08)]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1c1b18] truncate">{u.name}</div>
                      <div className="text-[10px] text-[#6e6a61] truncate">
                        {u.email || u.phone || "Guest"}
                      </div>
                      <div className="text-[10px] text-[#486149] font-mono font-semibold truncate">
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
                        className="shrink-0 px-2.5 py-1.5 rounded-full bg-[#d95338] text-white text-[10px] font-extrabold hover:bg-[#c4452b] shadow-sm"
                      >
                        + किराया कार्ड
                      </button>
                    ) : (
                      <span className="shrink-0 px-2 py-1 rounded-full bg-[#eef3ee] border border-[#7d947e]/40 text-[#3f5841] text-[10px] font-bold">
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
                isPaid ? "rgba(125, 148, 126, 0.12)" : "rgba(217, 83, 56, 0.08)"
              }
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1c1b18] flex items-center gap-1.5">
                      {t.name}
                      {t.idVerified ? (
                        <span
                          className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#eef3ee] border border-[#7d947e]/40 text-[#3f5841] text-[10px]"
                          title="ID Verified"
                        >
                          ✓
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]/30">
                          ID बाकी
                        </span>
                      )}
                    </h3>
                    <span className="text-xs text-[#6e6a61] block mt-0.5">
                      {t.room} • {t.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                        isPaid
                          ? "bg-[#eef3ee] text-[#3f5841] border-[#7d947e]/45"
                          : "bg-[#d95338]/12 text-[#b83b22] border-[#d95338]/30"
                      }`}
                    >
                      {isPaid ? "PAID" : `DUE ₹${totalBill.toLocaleString("en-IN")}`}
                    </span>
                    {isAdmin && (
                      <button
                        onClick={() => onDeleteTenant(t.id)}
                        className="p-1.5 rounded-full bg-[#f2efe9] hover:bg-[#d95338]/15 text-[#6e6a61] hover:text-[#d95338] transition-colors"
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
                    className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#f2efe9] border border-[rgba(28,27,24,0.08)] text-[#1c1b18]"
                    suppressHydrationWarning
                  >
                    <Calendar className="w-3 h-3 text-[#d95338]" /> किराया:{" "}
                    {formatDate(t.rentDueDate)}
                  </span>
                  {electricityBill > 0 && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#fef3c7] border border-[#f59e0b]/35 text-[#92400e]"
                      suppressHydrationWarning
                    >
                      <Zap className="w-3 h-3" /> बिजली:{" "}
                      {formatDate(t.electricityDueDate)}
                    </span>
                  )}
                </div>

                {/* Breakdown */}
                <div className="p-3.5 rounded-2xl bg-[#f2efe9] border border-[rgba(28,27,24,0.08)] text-xs space-y-2 my-3">
                  <div className="flex justify-between text-[#6e6a61]">
                    <span>किराया</span>
                    <span className="font-mono text-[#1c1b18] font-semibold">
                      ₹{t.monthlyRent.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {electricityBill > 0 && (
                    <div className="flex justify-between text-[#6e6a61]">
                      <span className="flex items-center gap-1 text-[#92400e] font-semibold">
                        <Zap className="w-3 h-3" /> बिजली बिल
                      </span>
                      <span className="font-mono text-[#1c1b18] font-semibold">
                        + ₹{electricityBill.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-[#1c1b18] pt-2 border-t border-[rgba(28,27,24,0.08)]">
                    <span>कुल रकम</span>
                    <span className="font-mono text-[#d95338] text-sm font-extrabold">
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
                      className="flex-1 py-2 rounded-full border border-[rgba(28,27,24,0.12)] hover:border-[#d95338]/40 bg-[#f2efe9] text-[#1c1b18] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <SlidersHorizontal className="w-3 h-3 text-[#d95338]" /> तारीख और बिल सेट करें
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onPushReminder(t, totalBill)}
                      className="px-3.5 py-2 rounded-full bg-[#fef3c7] border border-[#f59e0b]/45 text-[#92400e] hover:bg-[#fde047]/60 text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all"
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
                      className="flex-1 py-2.5 rounded-full bg-[#7d947e] hover:bg-[#6a816b] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                      <Send className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  )}

                  {!isPaid && isAdmin ? (
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handlePaid(t)}
                      className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Paid मार्क करें
                    </motion.button>
                  ) : (
                    <button
                      onClick={() => setActiveReceipt(t)}
                      className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] hover:border-[rgba(28,27,24,0.25)] bg-[#f2efe9] text-[#1c1b18] text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#1c1b18]">
                नया किरायेदार / स्टूडेंट जोड़ें
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 rounded-full bg-[#f2efe9] text-[#6e6a61] hover:text-[#1c1b18] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTenant} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
                    पूरा नाम
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. विकास कुमार"
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
                    रूम / बेड नंबर
                  </label>
                  <input
                    type="text"
                    required
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    placeholder="e.g. Room 205"
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
                    फ़ोन नंबर (WhatsApp)
                  </label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
                    कैटेगरी
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 editorial-input text-xs"
                  >
                    <option value="Student Hostel">Student Hostel</option>
                    <option value="Family Rent">Family Rent</option>
                    <option value="Working PG">Working PG</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
                    महीने का किराया (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={newRent}
                    onChange={(e) => setNewRent(Number(e.target.value))}
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
                    किराया तारीख
                  </label>
                  <input
                    type="date"
                    value={newRentDate}
                    onChange={(e) => setNewRentDate(e.target.value)}
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-[#1c1b18] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#d95338]" /> तारीख और बिल सेट करें
                </h3>
                <p className="text-[11px] text-[#6e6a61]">
                  {editingTenant.name} • {editingTenant.room}
                </p>
              </div>
              <button
                onClick={() => setEditingTenant(null)}
                className="w-7 h-7 rounded-full bg-[#f2efe9] text-[#6e6a61] hover:text-[#1c1b18] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                    किराया रकम (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={editRentAmount}
                    onChange={(e) => setEditRentAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 editorial-input text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                    किराया तारीख
                  </label>
                  <input
                    type="date"
                    required
                    value={editRentDate}
                    onChange={(e) => setEditRentDate(e.target.value)}
                    className="w-full px-3 py-2.5 editorial-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[rgba(28,27,24,0.08)]">
                <div>
                  <label className="text-[11px] font-mono font-bold text-[#92400e] block mb-1.5">
                    बिजली बिल (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editElecAmount}
                    onChange={(e) => setEditElecAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 editorial-input text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono font-bold text-[#92400e] block mb-1.5">
                    बिजली बिल तारीख
                  </label>
                  <input
                    type="date"
                    value={editElecDate}
                    onChange={(e) => setEditElecDate(e.target.value)}
                    className="w-full px-3 py-2.5 editorial-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61] hover:text-[#1c1b18]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)] text-center"
          >
            <div className="text-3xl mb-2">🧾</div>
            <h3 className="text-base font-extrabold text-[#1c1b18]">
              किराया रसीद (Receipt)
            </h3>
            <p className="text-[11px] font-mono text-[#6e6a61] mb-4">
              VERIFIED TRANSACTION
            </p>

            <div className="space-y-2.5 text-xs text-left bg-[#f2efe9] p-4 rounded-2xl border border-[rgba(28,27,24,0.08)] mb-5">
              <div className="flex justify-between">
                <span className="text-[#6e6a61]">नाम</span>
                <span className="font-bold text-[#1c1b18]">{activeReceipt.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6e6a61]">रूम</span>
                <span className="text-[#1c1b18] font-medium">{activeReceipt.room}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6e6a61]">कुल रकम</span>
                <span className="font-mono font-bold text-[#3f5841]">
                  ₹
                  {(
                    activeReceipt.monthlyRent + getElecBill(activeReceipt)
                  ).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6e6a61]">Status</span>
                <span className="font-mono text-[#3f5841] font-bold">
                  PAID ✓
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-full bg-[#f2efe9] hover:bg-[#e8e3da] border border-[rgba(28,27,24,0.12)] text-xs font-bold text-[#1c1b18] flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> प्रिंट / PDF
              </button>
              <button
                onClick={() => setActiveReceipt(null)}
                className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
