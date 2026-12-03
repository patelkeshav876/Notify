"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Building2, Droplet, Sparkles, X } from "lucide-react";

export interface PropertyDetails {
  propertyName: string;
  houseType: string;
  waterSource: string;
  waterTiming: string;
  upiOrPaymentNote: string;
  houseRules: string;
}

interface OwnerRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: PropertyDetails;
  onSave: (data: PropertyDetails) => void;
}

const HOUSE_TYPES = [
  "Apartment / Flats",
  "Student Hostel / PG",
  "Independent House / Rooms",
  "Mixed (Flats + Hostel)",
];

export default function OwnerRegisterModal({
  isOpen,
  onClose,
  initialData,
  onSave,
}: OwnerRegisterModalProps) {
  const [form, setForm] = useState<PropertyDetails>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-acid/15 border border-acid/30 flex items-center justify-center text-acid">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Owner Property Setup
              </h3>
              <p className="text-[11px] text-slate-400">
                Only essential details visible to your tenants
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Property Name */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
              PROPERTY / HOSTEL NAME
            </label>
            <input
              type="text"
              required
              value={form.propertyName}
              onChange={(e) => setForm({ ...form, propertyName: e.target.value })}
              placeholder="e.g. Shanti Niwas & Hostel"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* House Type Pills */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
              HOUSE / PROPERTY TYPE
            </label>
            <div className="grid grid-cols-2 gap-2">
              {HOUSE_TYPES.map((ht) => (
                <button
                  key={ht}
                  type="button"
                  onClick={() => setForm({ ...form, houseType: ht })}
                  className={`px-3 py-2.5 rounded-2xl text-xs font-bold border text-left transition-all ${
                    form.houseType === ht
                      ? "bg-white text-black border-white shadow-[0_0_16px_rgba(255,255,255,0.2)]"
                      : "bg-white/[0.03] border-white/[0.08] text-slate-300 hover:border-white/20"
                  }`}
                >
                  {ht}
                </button>
              ))}
            </div>
          </div>

          {/* Water Source & Timing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1 mb-1.5">
                <Droplet className="w-3 h-3 text-cyan-400" /> WATER SOURCE
              </label>
              <input
                type="text"
                value={form.waterSource}
                onChange={(e) => setForm({ ...form, waterSource: e.target.value })}
                placeholder="e.g. Shared Borewell + Tank"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                USUAL WATER TIMING
              </label>
              <input
                type="text"
                value={form.waterTiming}
                onChange={(e) => setForm({ ...form, waterTiming: e.target.value })}
                placeholder="e.g. 7:00 AM & 6:30 PM"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* UPI ID for Rent */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
              RENT PAYMENT UPI / NOTE
            </label>
            <input
              type="text"
              value={form.upiOrPaymentNote}
              onChange={(e) =>
                setForm({ ...form, upiOrPaymentNote: e.target.value })
              }
              placeholder="e.g. owner@okaxis"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Key House Rules for Tenants */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
              KEY RULES FOR RESIDENTS
            </label>
            <textarea
              rows={2}
              value={form.houseRules}
              onChange={(e) => setForm({ ...form, houseRules: e.target.value })}
              placeholder="e.g. Main gate closes at 10:30 PM • Keep common areas clean"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-white/[0.1] text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-acid text-black hover:brightness-110 text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Save Property Info
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
