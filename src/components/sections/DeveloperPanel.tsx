"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import AnimatedIcon from "../ui/AnimatedIcon";
import { UserPlus, Shield, Plus, CheckCircle2, Utensils } from "lucide-react";
import type { AppUser, HostelProperty } from "@/lib/dbSync";
import {
  createDefaultMessConfig,
  MessFacilityFields,
  type MessFacilityConfig,
  type PropertyDetails,
} from "../modals/OwnerRegisterModal";

interface DevPanelProps {
  properties: HostelProperty[];
  users: AppUser[];
  activePropertyId: string;
  onSelectProperty: (id: string) => void;
  onAddHostel: (details: PropertyDetails) => void;
  onCreateAdmin: (admin: {
    name: string;
    email: string;
    phone: string;
    password: string;
    propertyId: string;
  }) => void;
}

export default function DeveloperPanel({
  properties,
  users,
  activePropertyId,
  onSelectProperty,
  onAddHostel,
  onCreateAdmin,
}: DevPanelProps) {
  const [showHostelForm, setShowHostelForm] = useState(false);
  const [showAdminForm, setShowAdminForm] = useState(false);

  // Add Hostel form
  const [propName, setPropName] = useState("");
  const [houseType, setHouseType] = useState("Student Hostel / PG");
  const [waterTiming, setWaterTiming] = useState("Subah 7 AM & Shaam 6 PM");
  const [upi, setUpi] = useState("owner@upi");
  const [rules, setRules] = useState("Gate raat 10:30 PM band hoga");
  const [hasFoodFacility, setHasFoodFacility] = useState(false);
  const [messConfig, setMessConfig] = useState<MessFacilityConfig>(createDefaultMessConfig());

  // Assign Admin form
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPropId, setAdminPropId] = useState(activePropertyId);

  const handleHostelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propName) return;
    onAddHostel({
      propertyName: propName,
      houseType,
      waterSource: "Borewell + Overhead Tank",
      waterTiming,
      upiOrPaymentNote: upi,
      houseRules: rules,
      hasFoodFacility,
      messConfig: hasFoodFacility ? messConfig : undefined,
    });
    setPropName("");
    setHasFoodFacility(false);
    setMessConfig(createDefaultMessConfig());
    setShowHostelForm(false);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminName || !adminEmail || !adminPassword) return;
    onCreateAdmin({
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      password: adminPassword,
      propertyId: adminPropId || properties[0]?.id || "default-property",
    });
    setAdminName("");
    setAdminEmail("");
    setAdminPhone("");
    setAdminPassword("");
    setShowAdminForm(false);
  };

  const admins = users.filter((u) => u.role === "admin");

  return (
    <section className="pt-24 pb-8 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] transition-colors duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-start gap-3">
            <AnimatedIcon
              name="propertyBuilding"
              size={44}
              trigger="hover"
              rounded="rounded-2xl"
              className="mt-1"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--gold-bg)] border border-[#f59e0b]/40 text-[var(--gold-ink)] text-[11px] font-mono font-bold uppercase mb-2">
                <Shield className="w-3.5 h-3.5" /> Developer Control Panel
              </div>
              <h2 className="text-2xl font-extrabold text-[var(--ink-primary)]">
                हॉस्टल और Admin मैनेज करें
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                सिर्फ़ Developer नए हॉस्टल जोड़ सकता है और Owner (Admin) बना सकता है।
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowHostelForm(true)}
              className="px-4 py-2 rounded-full bg-[var(--surface-subtle)] border border-[var(--border-input)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" /> नया हॉस्टल जोड़ें
            </button>
            <button
              onClick={() => {
                setAdminPropId(activePropertyId);
                setShowAdminForm(true);
              }}
              className="px-4 py-2 rounded-full bg-[var(--accent-terracotta)] text-white hover:bg-[var(--accent-terracotta-hover)] text-xs font-extrabold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
            >
              <UserPlus className="w-3.5 h-3.5" /> Admin (Owner) बनाएं
            </button>
          </div>
        </div>

        {/* Hostels List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((p) => {
            const assignedAdmins = admins.filter((a) => a.propertyId === p.id);
            const isActive = p.id === activePropertyId;
            return (
              <AceternityCard
                key={p.id}
                className={
                  isActive
                    ? "border-[var(--accent-terracotta)] ring-2 ring-[var(--accent-terracotta)]/15"
                    : "bg-[var(--surface-subtle)]"
                }
              >
                <div onClick={() => onSelectProperty(p.id)} className="cursor-pointer">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <AnimatedIcon
                        name="propertyBuilding"
                        size={30}
                        trigger="active"
                        active={isActive}
                        rounded="rounded-xl"
                      />
                      <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
                        {p.propertyName}
                      </h3>
                    </div>
                    {isActive && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--gold-bg)] text-[var(--gold-ink)] border border-[#f59e0b]/40 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Selected
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <p className="text-xs text-[var(--sage-ink)] font-semibold">{p.houseType}</p>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        p.hasFoodFacility
                          ? "bg-[var(--sage-bg)] text-[var(--sage-ink)] border-[var(--accent-sage)]/40"
                          : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border-hairline)]"
                      }`}
                    >
                      {p.hasFoodFacility ? (
                        <AnimatedIcon name="messPlate" size={13} surface="clean" trigger="hover" />
                      ) : (
                        <Utensils className="w-2.5 h-2.5" />
                      )}
                      {p.hasFoodFacility ? "Mess: Yes" : "Mess: No"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] mb-3">
                    💧 {p.waterTiming}
                  </p>

                  <div className="pt-2.5 border-t border-[var(--border-hairline)] text-[11px]">
                    <span className="text-[var(--ink-muted)] block mb-1">
                      Assigned Admin (Owner):
                    </span>
                    {assignedAdmins.length > 0 ? (
                      assignedAdmins.map((a) => (
                        <div key={a.id} className="text-[var(--sage-ink)] font-bold">
                          👑 {a.name} ({a.email})
                        </div>
                      ))
                    ) : (
                      <span className="text-[var(--accent-terracotta)] font-semibold">
                        Abhi koi Admin assign nahi hai
                      </span>
                    )}
                  </div>
                </div>
              </AceternityCard>
            );
          })}
        </div>
      </div>

      {/* Add Hostel Modal */}
      {showHostelForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] max-h-[90vh] overflow-y-auto text-[var(--ink-primary)]"
          >
            <h3 className="text-base font-extrabold text-[var(--ink-primary)] mb-4">
              Naya Hostel / Building Add Karein
            </h3>
            <form onSubmit={handleHostelSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  HOSTEL / BUILDING KA NAAM
                </label>
                <input
                  type="text"
                  required
                  value={propName}
                  onChange={(e) => setPropName(e.target.value)}
                  placeholder="e.g. Sunrise Boys Hostel"
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  GHAR / HOSTEL TYPE
                </label>
                <select
                  value={houseType}
                  onChange={(e) => setHouseType(e.target.value)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                >
                  <option value="Student Hostel / PG">Student Hostel / PG</option>
                  <option value="Apartment / Flats">Apartment / Flats</option>
                  <option value="Independent House / Rooms">Independent House / Rooms</option>
                  <option value="Hostel + Flats (Mixed)">Hostel + Flats (Mixed)</option>
                </select>
              </div>

              {/* Conditional Food / Mess Facility */}
              <MessFacilityFields
                hasFoodFacility={hasFoodFacility}
                onChangeHasFood={setHasFoodFacility}
                messConfig={messConfig}
                onChangeMessConfig={setMessConfig}
              />

              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  PAANI AANE KA TIME
                </label>
                <input
                  type="text"
                  value={waterTiming}
                  onChange={(e) => setWaterTiming(e.target.value)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  RENT UPI ID
                </label>
                <input
                  type="text"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  ZAROOORI RULES (STUDENTS KE LIYE)
                </label>
                <input
                  type="text"
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHostelForm(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                >
                  Hostel Save Karein
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Create Admin Modal */}
      {showAdminForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
          >
            <h3 className="text-base font-extrabold text-[var(--ink-primary)] mb-4 flex items-center gap-2">
              <AnimatedIcon name="userProfile" size={24} surface="clean" trigger="hover" />
              <span>नया Admin (Owner) Banayein</span>
            </h3>
            <form onSubmit={handleAdminSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  KAUNSE HOSTEL KA ADMIN HAI?
                </label>
                <select
                  value={adminPropId}
                  onChange={(e) => setAdminPropId(e.target.value)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.propertyName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  OWNER KA NAAM
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="e.g. Suresh Sharma"
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="suresh@jalgriha.in"
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                    PHONE
                  </label>
                  <input
                    type="tel"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 editorial-input text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                  LOGIN PASSWORD
                </label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Owner ko dene ke liye password"
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminForm(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                >
                  Admin Banayein
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </section>
  );
}
