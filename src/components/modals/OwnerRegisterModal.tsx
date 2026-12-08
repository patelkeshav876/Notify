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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)] max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#fef3c7] border border-[#f59e0b]/35 flex items-center justify-center text-[#d95338]">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#1c1b18]">
                Owner Property Setup
              </h3>
              <p className="text-[11px] text-[#6e6a61]">
                Only essential details visible to your tenants
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f2efe9] text-[#6e6a61] hover:text-[#1c1b18] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Property Name */}
          <div>
            <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
              PROPERTY / HOSTEL NAME
            </label>
            <input
              type="text"
              required
              value={form.propertyName}
              onChange={(e) => setForm({ ...form, propertyName: e.target.value })}
              placeholder="e.g. Shanti Niwas & Hostel"
              className="w-full px-3.5 py-2.5 editorial-input text-sm"
            />
          </div>

          {/* House Type Pills */}
          <div>
            <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
              HOUSE / PROPERTY TYPE
            </label>
            <div className="grid grid-cols-2 gap-2">
              {HOUSE_TYPES.map((ht) => (
                <button
                  key={ht}
                  type="button"
                  onClick={() => setForm({ ...form, houseType: ht })}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                    form.houseType === ht
                      ? "bg-[#d95338] text-white border-[#d95338] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                      : "bg-[#f2efe9] border-[rgba(28,27,24,0.1)] text-[#1c1b18] hover:border-[rgba(28,27,24,0.22)]"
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
              <label className="text-[11px] font-mono font-semibold text-[#6e6a61] flex items-center gap-1 mb-1.5">
                <Droplet className="w-3 h-3 text-[#d95338]" /> WATER SOURCE
              </label>
              <input
                type="text"
                value={form.waterSource}
                onChange={(e) => setForm({ ...form, waterSource: e.target.value })}
                placeholder="e.g. Shared Borewell + Tank"
                className="w-full px-3.5 py-2.5 editorial-input text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                USUAL WATER TIMING
              </label>
              <input
                type="text"
                value={form.waterTiming}
                onChange={(e) => setForm({ ...form, waterTiming: e.target.value })}
                placeholder="e.g. 7:00 AM & 6:30 PM"
                className="w-full px-3.5 py-2.5 editorial-input text-xs"
              />
            </div>
          </div>

          {/* UPI ID for Rent */}
          <div>
            <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
              RENT PAYMENT UPI / NOTE
            </label>
            <input
              type="text"
              value={form.upiOrPaymentNote}
              onChange={(e) =>
                setForm({ ...form, upiOrPaymentNote: e.target.value })
              }
              placeholder="e.g. owner@okaxis"
              className="w-full px-3.5 py-2.5 editorial-input text-xs"
            />
          </div>

          {/* Key House Rules for Tenants */}
          <div>
            <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
              KEY RULES FOR RESIDENTS
            </label>
            <textarea
              rows={2}
              value={form.houseRules}
              onChange={(e) => setForm({ ...form, houseRules: e.target.value })}
              placeholder="e.g. Main gate closes at 10:30 PM • Keep common areas clean"
              className="w-full px-3.5 py-2.5 editorial-input text-xs"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61] hover:text-[#1c1b18]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
            >
              <Sparkles className="w-3.5 h-3.5" /> Save Property Info
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
