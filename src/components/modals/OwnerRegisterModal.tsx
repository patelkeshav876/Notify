"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Building2, Droplet, Sparkles, Utensils, X } from "lucide-react";

export interface MealSlotConfig {
  menu: string;
  timing: string;
  available: boolean;
}

export interface MessFacilityConfig {
  breakfast: MealSlotConfig;
  lunch: MealSlotConfig;
  snacks: MealSlotConfig;
  dinner: MealSlotConfig;
  foodCharges: number;
  chargesNote?: string;
}

export interface PropertyDetails {
  propertyName: string;
  houseType: string;
  waterSource: string;
  waterTiming: string;
  upiOrPaymentNote: string;
  houseRules: string;
  hasFoodFacility?: boolean;
  messConfig?: MessFacilityConfig;
}

export function createDefaultMessConfig(): MessFacilityConfig {
  return {
    breakfast: {
      menu: "Aloo Paratha + Dahi + Chai",
      timing: "8:00 AM - 9:30 AM",
      available: true,
    },
    lunch: {
      menu: "Dal Tadka + Chawal + 4 Roti + Sabzi",
      timing: "12:30 PM - 2:30 PM",
      available: true,
    },
    snacks: {
      menu: "Samosa / Poha + Chai",
      timing: "5:00 PM - 6:00 PM",
      available: false,
    },
    dinner: {
      menu: "Paneer Butter Masala + Roti + Salad",
      timing: "8:00 PM - 9:30 PM",
      available: true,
    },
    foodCharges: 0,
    chargesNote: "",
  };
}

interface MessFieldsProps {
  hasFoodFacility: boolean;
  onChangeHasFood: (val: boolean) => void;
  messConfig: MessFacilityConfig;
  onChangeMessConfig: (next: MessFacilityConfig) => void;
}

const MEAL_ROWS: Array<{
  key: keyof Pick<MessFacilityConfig, "breakfast" | "lunch" | "snacks" | "dinner">;
  label: string;
}> = [
  { key: "breakfast", label: "🌅 Breakfast" },
  { key: "lunch", label: "☀️ Lunch" },
  { key: "snacks", label: "☕ Evening Snacks" },
  { key: "dinner", label: "🌙 Dinner" },
];

export function MessFacilityFields({
  hasFoodFacility,
  onChangeHasFood,
  messConfig,
  onChangeMessConfig,
}: MessFieldsProps) {
  const updateMeal = (
    key: "breakfast" | "lunch" | "snacks" | "dinner",
    patch: Partial<MealSlotConfig>
  ) => {
    onChangeMessConfig({
      ...messConfig,
      [key]: { ...messConfig[key], ...patch },
    });
  };

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] space-y-3">
      <div>
        <label className="text-[11px] font-mono font-bold text-[var(--ink-primary)] flex items-center gap-1.5 mb-2">
          <Utensils className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
          Do you provide food/mess facilities?
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeHasFood(true)}
            className={`py-2 rounded-xl text-xs font-extrabold border transition-all ${
              hasFoodFacility
                ? "bg-[var(--accent-terracotta)] text-white border-[var(--accent-terracotta)] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                : "bg-[var(--surface)] border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Yes — Mess Available
          </button>
          <button
            type="button"
            onClick={() => onChangeHasFood(false)}
            className={`py-2 rounded-xl text-xs font-extrabold border transition-all ${
              !hasFoodFacility
                ? "bg-[var(--ink-primary)] text-[var(--surface)] border-[var(--ink-primary)]"
                : "bg-[var(--surface)] border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            No — Self / No Mess
          </button>
        </div>
      </div>

      {hasFoodFacility && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                FOOD CHARGES (₹ / MONTH)
              </label>
              <input
                type="number"
                min="0"
                value={messConfig.foodCharges}
                onChange={(e) =>
                  onChangeMessConfig({
                    ...messConfig,
                    foodCharges: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                placeholder="0 = Included in Rent"
                className="w-full px-3 py-2 editorial-input bg-[var(--surface)] text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                CHARGES NOTE
              </label>
              <input
                type="text"
                value={messConfig.chargesNote || ""}
                onChange={(e) =>
                  onChangeMessConfig({ ...messConfig, chargesNote: e.target.value })
                }
                placeholder="e.g. Included in rent"
                className="w-full px-3 py-2 editorial-input bg-[var(--surface)] text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            {MEAL_ROWS.map(({ key, label }) => {
              const slot = messConfig[key];
              return (
                <div
                  key={key}
                  className="p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[var(--ink-primary)]">
                      {label}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateMeal(key, { available: !slot.available })}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                        slot.available
                          ? "bg-[var(--sage-bg)] text-[var(--sage-ink)] border-[var(--accent-sage)]/45"
                          : "bg-[var(--surface-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]"
                      }`}
                    >
                      {slot.available ? "Available ✓" : "Off"}
                    </button>
                  </div>
                  {slot.available && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      <input
                        type="text"
                        value={slot.timing}
                        onChange={(e) => updateMeal(key, { timing: e.target.value })}
                        placeholder="Timing"
                        className="px-2.5 py-1.5 editorial-input text-[11px]"
                      />
                      <input
                        type="text"
                        value={slot.menu}
                        onChange={(e) => updateMeal(key, { menu: e.target.value })}
                        placeholder="Menu items..."
                        className="sm:col-span-2 px-2.5 py-1.5 editorial-input text-[11px]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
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
  const [form, setForm] = useState<PropertyDetails>({
    ...initialData,
    hasFoodFacility: Boolean(initialData.hasFoodFacility),
    messConfig: initialData.messConfig || createDefaultMessConfig(),
  });

  useEffect(() => {
    setForm({
      ...initialData,
      hasFoodFacility: Boolean(initialData.hasFoodFacility),
      messConfig: initialData.messConfig || createDefaultMessConfig(),
    });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      hasFoodFacility: Boolean(form.hasFoodFacility),
      messConfig: form.hasFoodFacility ? form.messConfig : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] max-h-[90vh] overflow-y-auto text-[var(--ink-primary)]"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[var(--gold-bg)] border border-[#f59e0b]/35 flex items-center justify-center text-[var(--accent-terracotta)]">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                Owner Property Setup
              </h3>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Only essential details visible to your tenants
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Property Name */}
          <div>
            <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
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
            <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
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
                      ? "bg-[var(--accent-terracotta)] text-white border-[var(--accent-terracotta)] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                      : "bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--ink-muted)]"
                  }`}
                >
                  {ht}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Food / Mess Facility */}
          <MessFacilityFields
            hasFoodFacility={Boolean(form.hasFoodFacility)}
            onChangeHasFood={(val) =>
              setForm({
                ...form,
                hasFoodFacility: val,
                messConfig: form.messConfig || createDefaultMessConfig(),
              })
            }
            messConfig={form.messConfig || createDefaultMessConfig()}
            onChangeMessConfig={(messConfig) => setForm({ ...form, messConfig })}
          />

          {/* Water Source & Timing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] flex items-center gap-1 mb-1.5">
                <Droplet className="w-3 h-3 text-[var(--accent-terracotta)]" /> WATER SOURCE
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
              <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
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
            <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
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
            <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1.5">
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
              className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
            >
              <Sparkles className="w-3.5 h-3.5" /> Save Property Info
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
