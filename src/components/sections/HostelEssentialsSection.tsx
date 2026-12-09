"use client";

import React, { useState, useEffect } from "react";
import { AceternityCard } from "../ui/AceternityCard";
import AnimatedIcon from "../ui/AnimatedIcon";
import { DoorOpen, PhoneCall, Pencil, Plus, Check, X, Clock } from "lucide-react";
import {
  normalizeMessMenu,
  type EmergencyContact,
  type LeaveRequest,
  type MessMenu,
  type UserRole,
} from "@/lib/dbSync";
import {
  MessFacilityFields,
  type MessFacilityConfig,
} from "../modals/OwnerRegisterModal";

interface HostelEssentialsProps {
  role: UserRole;
  currentUserName?: string;
  hasFoodFacility: boolean;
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
  hasFoodFacility,
  messMenu,
  emergencyContacts,
  leaveRequests,
  onSaveMessMenu,
  onSaveEmergencyContacts,
  onAddLeaveRequest,
  onApproveLeave,
}: HostelEssentialsProps) {
  const normalized = normalizeMessMenu(messMenu);

  const [isEditingMenu, setIsEditingMenu] = useState(false);
  const [menuForm, setMenuForm] = useState<MessFacilityConfig>({
    breakfast: normalized.meals!.breakfast,
    lunch: normalized.meals!.lunch,
    snacks: normalized.meals!.snacks,
    dinner: normalized.meals!.dinner,
    foodCharges: normalized.foodCharges || 0,
    chargesNote: normalized.chargesNote || "",
  });

  useEffect(() => {
    const next = normalizeMessMenu(messMenu);
    setMenuForm({
      breakfast: next.meals!.breakfast,
      lunch: next.meals!.lunch,
      snacks: next.meals!.snacks,
      dinner: next.meals!.dinner,
      foodCharges: next.foodCharges || 0,
      chargesNote: next.chargesNote || "",
    });
  }, [messMenu]);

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
    if (!hasFoodFacility) return;
    onSaveMessMenu({
      breakfast: menuForm.breakfast.menu,
      lunch: menuForm.lunch.menu,
      snacks: menuForm.snacks.menu,
      dinner: menuForm.dinner.menu,
      foodCharges: menuForm.foodCharges,
      chargesNote: menuForm.chargesNote,
      meals: {
        breakfast: menuForm.breakfast,
        lunch: menuForm.lunch,
        snacks: menuForm.snacks,
        dinner: menuForm.dinner,
      },
    });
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

  const mealItems = [
    {
      key: "breakfast",
      label: "🌅 नाश्ता (Breakfast)",
      colorClass: "text-[var(--gold-ink)]",
      slot: normalized.meals!.breakfast,
    },
    {
      key: "lunch",
      label: "☀️ दोपहर (Lunch)",
      colorClass: "text-[var(--sage-ink)]",
      slot: normalized.meals!.lunch,
    },
    {
      key: "snacks",
      label: "☕ शाम का नाश्ता (Evening Snacks)",
      colorClass: "text-[var(--gold-ink)]",
      slot: normalized.meals!.snacks,
    },
    {
      key: "dinner",
      label: "🌙 रात (Dinner)",
      colorClass: "text-[var(--accent-terracotta)]",
      slot: normalized.meals!.dinner,
    },
  ].filter((m) => m.slot.available && m.slot.menu.trim().length > 0);

  return (
    <section id="hostel-life" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--accent-sage)]/40 bg-[var(--sage-bg)] text-[var(--sage-ink)] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
          {hasFoodFacility ? (
            <>
              <AnimatedIcon name="messPlate" size={16} surface="clean" trigger="hover" />
              <span>हॉस्टल की रोज़मर्रा सुविधाएं</span>
            </>
          ) : (
            "🏠 हॉस्टल गेट पास और हेल्पलाइन"
          )}
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink-primary)]">
          {hasFoodFacility
            ? "खाने का मेन्यू, छुट्टी और ज़रूरी नंबर।"
            : "छुट्टी, लेट एंट्री और ज़रूरी नंबर।"}
        </h2>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
          {hasFoodFacility
            ? "आज खाने में क्या है, लेट एंट्री/छुट्टी की जानकारी और इमरजेंसी नंबर — सब एक साथ।"
            : "लेट एंट्री/छुट्टी की जानकारी और इमरजेंसी नंबर — सब एक साथ।"}
        </p>
      </div>

      <div
        className={`grid grid-cols-1 ${
          hasFoodFacility ? "lg:grid-cols-3" : "lg:grid-cols-2"
        } gap-4`}
      >
        {/* 1. Conditional Mess / Food Menu (ONLY visible when property enables food facility) */}
        {hasFoodFacility && (
          <AceternityCard glowColor="rgba(245, 158, 11, 0.08)">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <AnimatedIcon
                    name="messMenu"
                    size={38}
                    trigger="hover"
                    rounded="rounded-2xl"
                  />
                  <div>
                    <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
                      आज का मेन्यू
                    </h3>
                    <p className="text-[11px] text-[var(--ink-muted)]">Mess / Khana</p>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => setIsEditingMenu(true)}
                    className="p-2 rounded-full bg-[var(--surface-subtle)] hover:bg-[var(--gold-bg)] text-[var(--gold-ink)] border border-[var(--border-hairline)]"
                    title="मेन्यू बदलें"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {(normalized.foodCharges || 0) > 0 || normalized.chargesNote ? (
                <div className="mb-3 px-3 py-2 rounded-xl bg-[var(--gold-bg)] border border-[#f59e0b]/35 text-[11px] font-bold text-[var(--gold-ink)] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <AnimatedIcon name="messPlate" size={18} surface="clean" trigger="hover" />
                    <span>Mess Charge</span>
                  </span>
                  <span className="font-mono">
                    {(normalized.foodCharges || 0) > 0
                      ? `₹${normalized.foodCharges!.toLocaleString("en-IN")}/month`
                      : ""}
                    {normalized.chargesNote
                      ? `${(normalized.foodCharges || 0) > 0 ? " • " : ""}${normalized.chargesNote}`
                      : ""}
                  </span>
                </div>
              ) : null}

              {mealItems.length > 0 ? (
                <div className="space-y-2.5 text-xs">
                  {mealItems.map((m) => (
                    <div
                      key={m.key}
                      className="p-3 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className={`text-[10px] font-mono font-bold ${m.colorClass}`}>
                          {m.label}
                        </span>
                        {m.slot.timing && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--ink-muted)]">
                            <Clock className="w-2.5 h-2.5" /> {m.slot.timing}
                          </span>
                        )}
                      </div>
                      <span className="text-[var(--ink-primary)] font-semibold">
                        {m.slot.menu}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] text-center">
                  मेन्यू अपडेट किया जा रहा है।
                </div>
              )}
            </div>
          </AceternityCard>
        )}

        {/* 2. Leave / Late Entry Pass */}
        <AceternityCard glowColor="rgba(125, 148, 126, 0.1)">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-[var(--sage-bg)] border border-[var(--accent-sage)]/40 flex items-center justify-center text-[var(--sage-ink)]">
                  <DoorOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
                    छुट्टी / लेट एंट्री
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">Gate Pass</p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (currentUserName) setStudentName(currentUserName);
                  setIsLeaveModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-[11px] font-extrabold flex items-center gap-1 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
              >
                <Plus className="w-3 h-3 stroke-[2.5]" /> रिक्वेस्ट
              </button>
            </div>

            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {leaveRequests.slice(0, 4).map((lr) => (
                <div
                  key={lr.id}
                  className="p-3 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[var(--ink-primary)]">
                      {lr.studentName} ({lr.room})
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        lr.status === "Approved"
                          ? "bg-[var(--sage-bg)] text-[var(--sage-ink)] border-[var(--accent-sage)]/45"
                          : "bg-[var(--gold-bg)] text-[var(--gold-ink)] border-[#f59e0b]/40"
                      }`}
                    >
                      {lr.status === "Approved" ? "Approved ✓" : "Pending"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {lr.leaveType}: {lr.reason} ({lr.returnTime})
                  </p>
                  {isAdmin && lr.status !== "Approved" && (
                    <button
                      onClick={() => onApproveLeave(lr.id)}
                      className="mt-2 px-3 py-1 rounded-full bg-[var(--accent-sage)] hover:opacity-90 text-white text-[10px] font-extrabold flex items-center gap-1"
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
        <AceternityCard glowColor="rgba(217, 83, 56, 0.08)">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-[var(--danger-bg)] border border-[var(--accent-terracotta)]/30 flex items-center justify-center text-[var(--accent-terracotta)]">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
                    ज़रूरी नंबर
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">1-Tap Call</p>
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={() => {
                    setContactsForm(emergencyContacts);
                    setIsEditingContacts(true);
                  }}
                  className="p-2 rounded-full bg-[var(--surface-subtle)] hover:bg-[var(--gold-bg)] text-[var(--accent-terracotta)] border border-[var(--border-hairline)]"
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
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-hairline)] transition-colors"
                >
                  <span className="font-bold text-[var(--ink-primary)]">{c.label}</span>
                  <span className="font-mono text-[11px] font-bold text-[var(--accent-terracotta)]">
                    📞 {c.phone}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </AceternityCard>
      </div>

      {/* Edit Mess Menu Modal (only reachable when hasFoodFacility is true) */}
      {hasFoodFacility && isEditingMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] max-h-[90vh] overflow-y-auto text-[var(--ink-primary)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                आज का मेन्यू बदलें
              </h3>
              <button
                onClick={() => setIsEditingMenu(false)}
                className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleMenuSave} className="space-y-3.5">
              <MessFacilityFields
                hasFoodFacility={true}
                onChangeHasFood={() => {}}
                messConfig={menuForm}
                onChangeMessConfig={setMenuForm}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingMenu(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                >
                  मेन्यू सेव करें ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave / Late Entry Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                छुट्टी / लेट एंट्री रिक्वेस्ट
              </h3>
              <button
                onClick={() => setIsLeaveModalOpen(false)}
                className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center"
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
                  className="w-full px-3 py-2 editorial-input text-xs"
                />
                <input
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="रूम नंबर"
                  className="w-full px-3 py-2 editorial-input text-xs"
                />
              </div>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveRequest["leaveType"])}
                className="w-full px-3 py-2 editorial-input text-xs"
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
                className="w-full px-3.5 py-2 editorial-input text-xs"
              />
              <input
                type="text"
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                placeholder="कब लौटेंगे? (e.g. रात 11:30 PM)"
                className="w-full px-3.5 py-2 editorial-input text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
              >
                Owner को भेजें ✓
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Emergency Contacts Modal */}
      {isEditingContacts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                इमरजेंसी नंबर बदलें
              </h3>
              <button
                onClick={() => setIsEditingContacts(false)}
                className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center"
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
                  <label className="text-[11px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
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
                    className="w-full px-3.5 py-2 editorial-input text-xs font-mono"
                  />
                </div>
              ))}
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] mt-2"
              >
                नंबर सेव करें ✓
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
