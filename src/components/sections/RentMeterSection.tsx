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
} from "lucide-react";
import confetti from "canvas-confetti";
import type { UserRole } from "@/lib/dbSync";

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
  electricityAmount?: number; // Direct override if set by owner
  prevMeterReading: number;
  currMeterReading: number;
  meterRate: number;
  paymentStatus: "Paid" | "Pending";
  lastPaymentDate?: string;
  idVerified: boolean;
}

interface RentProps {
  tenants: Tenant[];
  role: UserRole;
  upiId?: string;
  onMarkPaid: (id: string) => void;
  onUpdateSchedule: (id: string, updates: Partial<Tenant>) => void;
  onPushReminder: (tenant: Tenant, totalBill: number) => void;
}

export default function RentMeterSection({
  tenants,
  role,
  upiId = "owner@upi",
  onMarkPaid,
  onUpdateSchedule,
  onPushReminder,
}: RentProps) {
  const [activeReceipt, setActiveReceipt] = useState<Tenant | null>(null);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);

  // Edit Schedule Modal State
  const [editRentAmount, setEditRentAmount] = useState(0);
  const [editRentDate, setEditRentDate] = useState("");
  const [editElecAmount, setEditElecAmount] = useState(0);
  const [editElecDate, setEditElecDate] = useState("");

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

  const getElecBill = (t: Tenant) => {
    if (t.electricityAmount !== undefined) return t.electricityAmount;
    const units = Math.max(0, t.currMeterReading - t.prevMeterReading);
    return units * t.meterRate;
  };

  const totalPending = tenants
    .filter((t) => t.paymentStatus === "Pending")
    .reduce((acc, t) => acc + t.monthlyRent + getElecBill(t), 0);

  const paidCount = tenants.filter((t) => t.paymentStatus === "Paid").length;
  const progressPct =
    tenants.length > 0 ? Math.round((paidCount / tenants.length) * 100) : 0;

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
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 text-emerald-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-2.5">
            <IndianRupee className="w-3.5 h-3.5" /> Kiraya & Bijli Bill
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Kiraya, Bijli Bill aur Dates.
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Calendar se kiraya aur bijli bill ki date set karein aur phone par reminder bhejein.
          </p>
        </div>

        {/* Fintech Summary Pill */}
        <div className="w-full md:w-auto p-4 rounded-3xl border border-white/[0.08] bg-[#0b0c12]/90 backdrop-blur-xl flex items-center justify-between md:justify-start gap-5">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Pending Dues
            </div>
            <div className="text-2xl font-black font-mono text-rose-400">
              ₹{totalPending.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="h-9 w-px bg-white/[0.08]" />
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Cleared
            </div>
            <div className="text-2xl font-black font-mono text-emerald-400">
              {paidCount}/{tenants.length}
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

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenants.map((t) => {
          const electricityBill = getElecBill(t);
          const totalBill = t.monthlyRent + electricityBill;
          const isPaid = t.paymentStatus === "Paid";

          const waMessage = encodeURIComponent(
            `Hello ${t.name},\nFriendly reminder for ${t.room}.\n• Rent: ₹${t.monthlyRent} (Due: ${formatDate(
              t.rentDueDate
            )})\n` +
              (electricityBill > 0
                ? `• Electricity Bill: ₹${electricityBill} (Due: ${formatDate(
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
                          title="Govt ID Verified"
                        >
                          ✓
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300">
                          ID Pending
                        </span>
                      )}
                    </h3>
                    <span className="text-xs text-slate-400 block mt-0.5">
                      {t.room} • {t.type}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                      isPaid
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                        : "bg-rose-500/10 text-rose-300 border-rose-500/30"
                    }`}
                  >
                    {isPaid ? "PAID" : `DUE ₹${totalBill.toLocaleString("en-IN")}`}
                  </span>
                </div>

                {/* Calendar Due Date Pills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300"
                    suppressHydrationWarning
                  >
                    <Calendar className="w-3 h-3 text-cyan-400" /> Rent:{" "}
                    {formatDate(t.rentDueDate)}
                  </span>
                  {electricityBill > 0 && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-300"
                      suppressHydrationWarning
                    >
                      <Zap className="w-3 h-3" /> Elec:{" "}
                      {formatDate(t.electricityDueDate)}
                    </span>
                  )}
                </div>

                {/* Breakdown */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs space-y-2 my-3">
                  <div className="flex justify-between text-slate-400">
                    <span>Base Rent</span>
                    <span className="font-mono text-slate-200">
                      ₹{t.monthlyRent.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {electricityBill > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Zap className="w-3 h-3" /> Electricity Bill
                      </span>
                      <span className="font-mono text-slate-200">
                        + ₹{electricityBill.toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-white pt-2 border-t border-white/[0.06]">
                    <span>Total Monthly</span>
                    <span className="font-mono text-cyan-glow text-sm">
                      ₹{totalBill.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-2">
                {(role === "admin" || role === "developer") && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openScheduleModal(t)}
                      className="flex-1 py-2 rounded-full border border-white/[0.1] hover:border-cyan-400/40 bg-white/[0.03] text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <SlidersHorizontal className="w-3 h-3 text-cyan-400" /> Date & Bill Set Karein
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onPushReminder(t, totalBill)}
                      className="px-3.5 py-2 rounded-full bg-acid/15 border border-acid/40 text-acid hover:bg-acid/25 text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all"
                      title="Phone par reminder bhejein"
                    >
                      <BellRing className="w-3.5 h-3.5" /> Alert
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

                  {!isPaid && (role === "admin" || role === "developer") ? (
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handlePaid(t)}
                      className="flex-1 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Paid Mark Karein
                    </motion.button>
                  ) : (
                    <button
                      onClick={() => setActiveReceipt(t)}
                      className="flex-1 py-2.5 rounded-full border border-white/[0.1] hover:border-white/25 bg-white/[0.04] text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <FileCheck className="w-3.5 h-3.5" /> Raseed Dekhein
                    </button>
                  )}
                </div>
              </div>
            </AceternityCard>
          );
        })}
      </div>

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
                  <Calendar className="w-4 h-4 text-cyan-400" /> Schedule Rent & Bills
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
                    RENT AMOUNT (₹)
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
                    RENT DUE DATE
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
                    ELECTRICITY BILL (₹)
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
                    ELECTRICITY DUE DATE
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
                  Save Schedule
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
              Digital Rent Receipt
            </h3>
            <p className="text-[11px] font-mono text-slate-400 mb-4">
              VERIFIED TRANSACTION
            </p>

            <div className="space-y-2.5 text-xs text-left bg-white/[0.03] p-4 rounded-2xl border border-white/[0.06] mb-5">
              <div className="flex justify-between">
                <span className="text-slate-400">Tenant</span>
                <span className="font-bold text-white">{activeReceipt.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Unit</span>
                <span className="text-slate-200">{activeReceipt.room}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount Paid</span>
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
                <Printer className="w-3.5 h-3.5" /> Print PDF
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
