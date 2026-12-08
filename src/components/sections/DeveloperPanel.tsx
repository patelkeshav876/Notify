"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { Building2, UserPlus, Shield, Plus, CheckCircle2 } from "lucide-react";
import type { AppUser, HostelProperty } from "@/lib/dbSync";
import type { PropertyDetails } from "../modals/OwnerRegisterModal";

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
    });
    setPropName("");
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
      <div className="rounded-3xl border border-[rgba(28,27,24,0.1)] bg-[#ffffff] p-6 shadow-[0_4px_16px_rgba(28,27,24,0.05)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fef3c7] border border-[#f59e0b]/40 text-[#92400e] text-[11px] font-mono font-bold uppercase mb-2">
              <Shield className="w-3.5 h-3.5" /> Developer Control Panel
            </div>
            <h2 className="text-2xl font-extrabold text-[#1c1b18]">
              हॉस्टल और Admin मैनेज करें
            </h2>
            <p className="text-xs text-[#6e6a61] mt-0.5">
              सिर्फ़ Developer नए हॉस्टल जोड़ सकता है और Owner (Admin) बना सकता है।
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowHostelForm(true)}
              className="px-4 py-2 rounded-full bg-[#ffffff] border border-[rgba(28,27,24,0.14)] text-[#1c1b18] hover:bg-[#f2efe9] text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-[#d95338]" /> नया हॉस्टल जोड़ें
            </button>
            <button
              onClick={() => {
                setAdminPropId(activePropertyId);
                setShowAdminForm(true);
              }}
              className="px-4 py-2 rounded-full bg-[#d95338] text-white hover:bg-[#c4452b] text-xs font-extrabold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
                className={isActive ? "border-[#d95338] ring-2 ring-[#d95338]/15" : "bg-[#faf8f4]"}
              >
                <div onClick={() => onSelectProperty(p.id)} className="cursor-pointer">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#d95338]" />
                      <h3 className="text-sm font-extrabold text-[#1c1b18]">
                        {p.propertyName}
                      </h3>
                    </div>
                    {isActive && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]/40 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Selected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#486149] font-semibold mb-2">{p.houseType}</p>
                  <p className="text-[11px] text-[#6e6a61] mb-3">
                    💧 {p.waterTiming}
                  </p>

                  <div className="pt-2.5 border-t border-[rgba(28,27,24,0.08)] text-[11px]">
                    <span className="text-[#6e6a61] block mb-1">Assigned Admin (Owner):</span>
                    {assignedAdmins.length > 0 ? (
                      assignedAdmins.map((a) => (
                        <div key={a.id} className="text-[#3f5841] font-bold">
                          👑 {a.name} ({a.email})
                        </div>
                      ))
                    ) : (
                      <span className="text-[#d95338] font-semibold">Abhi koi Admin assign nahi hai</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <h3 className="text-base font-extrabold text-[#1c1b18] mb-4">
              Naya Hostel / Building Add Karein
            </h3>
            <form onSubmit={handleHostelSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <h3 className="text-base font-extrabold text-[#1c1b18] mb-4">
              Naya Admin (Owner) Banayein
            </h3>
            <form onSubmit={handleAdminSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1">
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
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
