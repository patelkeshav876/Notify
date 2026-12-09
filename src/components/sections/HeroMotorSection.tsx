"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import WaterSphereCanvas from "../3d/WaterSphereCanvas";
import AnimatedIcon from "../ui/AnimatedIcon";
import { SoundFx } from "@/lib/utils";
import {
  Power,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Wrench,
  Bell,
  Pencil,
} from "lucide-react";
import type { PropertyDetails } from "../modals/OwnerRegisterModal";
import type { HostelProperty, UserRole } from "@/lib/dbSync";

interface HeroProps {
  role: UserRole;
  motorState: {
    isOn: boolean;
    startedAt: string | null;
    autoOffMinutes: number;
    startedBy: string;
  };
  onToggleMotor: (autoOff: number) => void;
  onAlertTankFull: () => void;
  openTicketsCount?: number;
  pendingRentCount?: number;
  propertyProfile: PropertyDetails;
  properties?: HostelProperty[];
  activePropertyId?: string;
  onSelectProperty?: (id: string) => void;
  onOpenPropertySetup: () => void;
  pushEnabled: boolean;
  subscriberCount: number;
  onEnablePush: () => void;
}

export default function HeroMotorSection({
  role,
  motorState,
  onToggleMotor,
  onAlertTankFull,
  openTicketsCount = 2,
  pendingRentCount = 2,
  propertyProfile,
  properties = [],
  activePropertyId,
  onSelectProperty,
  onOpenPropertySetup,
  pushEnabled,
  subscriberCount,
  onEnablePush,
}: HeroProps) {
  const [selectedMins, setSelectedMins] = useState(30);
  const [elapsedSecs, setElapsedSecs] = useState(0);

  const canManage = role === "admin" || role === "developer";

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (motorState.isOn && motorState.startedAt) {
      interval = setInterval(() => {
        const diff = Math.floor(
          (Date.now() - new Date(motorState.startedAt!).getTime()) / 1000
        );
        setElapsedSecs(diff > 0 ? diff : 0);
      }, 1000);
    } else {
      setElapsedSecs(0);
    }
    return () => clearInterval(interval);
  }, [motorState.isOn, motorState.startedAt]);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handlePowerClick = () => {
    if (!motorState.isOn) {
      SoundFx.motorOn();
    } else {
      SoundFx.motorOff();
    }
    onToggleMotor(selectedMins);
  };

  const handleTankAlertClick = () => {
    SoundFx.tankFullAlarm();
    onAlertTankFull();
  };

  return (
    <section
      className={`relative ${
        role === "developer" ? "pt-6" : "pt-24 sm:pt-28"
      } pb-14 px-3 sm:px-4 max-w-5xl mx-auto`}
    >
      {/* Top Quick Status Strip */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-5"
      >
        <a
          href="#"
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-all ${
            motorState.isOn
              ? "bg-[var(--gold-bg)] border-[#f59e0b]/45 text-[var(--ink-primary)] shadow-sm"
              : "bg-[var(--surface)] border-[var(--border-hairline)] text-[var(--ink-primary)] shadow-[var(--shadow-card)] hover:border-[var(--ink-muted)]"
          }`}
        >
          <AnimatedIcon
            name="waterDrops"
            size={20}
            trigger="active"
            active={motorState.isOn}
            rounded="rounded-full"
          />
          <span>पानी: {motorState.isOn ? "मोटर चालू है" : "बंद है"}</span>
        </a>

        <a
          href="#complaints"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] hover:border-[#f59e0b]/50 text-xs font-semibold text-[var(--ink-primary)] shadow-[var(--shadow-card)] whitespace-nowrap transition-all"
        >
          <Wrench className="w-3.5 h-3.5 text-[#f59e0b]" />
          <span>{openTicketsCount} शिकायत बाकी</span>
        </a>

        <a
          href="#rent"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] hover:border-[var(--accent-sage)]/60 text-xs font-semibold text-[var(--ink-primary)] shadow-[var(--shadow-card)] whitespace-nowrap transition-all"
        >
          <AnimatedIcon name="rentWallet" size={18} surface="clean" trigger="hover" />
          <span>{pendingRentCount} किराया बाकी</span>
        </a>

        <button
          onClick={onEnablePush}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap transition-all ${
            pushEnabled
              ? "bg-[var(--sage-bg)] border-[var(--accent-sage)]/45 text-[var(--sage-ink)]"
              : "bg-[var(--accent-terracotta)] border-[var(--accent-terracotta)] text-white shadow-[0_4px_14px_rgba(217,83,56,0.25)] hover:bg-[var(--accent-terracotta-hover)]"
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>
            {pushEnabled
              ? `अलर्ट चालू (${subscriberCount})`
              : "फ़ोन अलर्ट चालू करें"}
          </span>
        </button>
      </motion.div>

      {/* Main Hero Header */}
      <div className="flex flex-col items-center text-center mb-8">
        {role === "admin" && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[var(--gold-bg)] border border-[#f59e0b]/40 text-[var(--gold-ink)] text-[11px] font-mono font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5" /> Owner / Admin Account
          </div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--ink-primary)] leading-[1.15]"
        >
          घर और हॉस्टल का{" "}
          <span className="text-[var(--accent-terracotta)]">
            स्मार्ट ऐप।
          </span>
        </motion.h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-lg mx-auto mt-3">
          पानी की मोटर अलर्ट, किराया-बिजली बिल रिमाइंडर और शिकायत — सब एक ही जगह, बिना बार-बार कॉल किए।
        </p>

        {/* Property Summary Pill */}
        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] shadow-[var(--shadow-card)] text-xs">
          <span className="flex items-center gap-2 font-bold text-[var(--ink-primary)]">
            <AnimatedIcon
              name="propertyBuilding"
              size={24}
              trigger="hover"
              rounded="rounded-lg"
            />
            {properties.length > 1 && onSelectProperty ? (
              <select
                value={activePropertyId || properties[0]?.id}
                onChange={(e) => onSelectProperty(e.target.value)}
                aria-label="Select Hostel or House"
                className="bg-transparent font-bold text-[var(--ink-primary)] focus:outline-none cursor-pointer pr-1"
              >
                {properties.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    className="bg-[var(--surface)] text-[var(--ink-primary)]"
                  >
                    {p.propertyName}
                  </option>
                ))}
              </select>
            ) : (
              propertyProfile.propertyName
            )}
          </span>
          <span className="text-[var(--ink-muted)]">•</span>
          <span className="text-[var(--sage-ink)] font-semibold">{propertyProfile.houseType}</span>
          <span className="text-[var(--ink-muted)] hidden sm:inline">•</span>
          <span className="text-[var(--ink-muted)] hidden sm:inline">
            💧 {propertyProfile.waterTiming}
          </span>
          {canManage && (
            <button
              onClick={onOpenPropertySetup}
              className="ml-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--gold-bg)] hover:opacity-90 text-[11px] font-bold text-[var(--gold-ink)] border border-[#f59e0b]/35 transition-colors"
            >
              <Pencil className="w-3 h-3" /> Edit Info
            </button>
          )}
        </div>
      </div>

      {/* Water Motor Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1 }}
        className="relative rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface)] p-6 sm:p-10 shadow-[var(--shadow-card)] overflow-hidden transition-colors duration-300"
      >
        <div
          className={`pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-[110px] transition-colors duration-700 ${
            motorState.isOn ? "bg-[#f59e0b]/20" : "bg-[var(--surface-subtle)]"
          }`}
        />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[var(--accent-sage)]/15 blur-[110px]" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: 3D Water Orb */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
            <div
              className={`absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-dashed transition-colors duration-500 animate-spin-slow pointer-events-none ${
                motorState.isOn ? "border-[#f59e0b]/60" : "border-[var(--border-hairline)]"
              }`}
            />

            <WaterSphereCanvas isMotorOn={motorState.isOn} />

            <div
              className={`mt-2 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-widest border transition-all ${
                motorState.isOn
                  ? "bg-[var(--gold-bg)] border-[#f59e0b]/45 text-[var(--gold-ink)] shadow-sm"
                  : "bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-muted)]"
              }`}
            >
              <AnimatedIcon
                name="waterLevel"
                size={16}
                surface="clean"
                trigger="active"
                active={motorState.isOn}
              />
              {motorState.isOn ? "मोटर चालू है" : "मोटर बंद है"}
            </div>
          </div>

          {/* Right: Simple Controls */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left gap-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-terracotta)] font-bold mb-1.5">
                <AnimatedIcon
                  name="waterDrops"
                  size={26}
                  trigger="active"
                  active={motorState.isOn}
                  rounded="rounded-lg"
                />
                <span>पानी की मोटर</span>
              </div>
              <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-[var(--ink-primary)]">
                {formatTimer(elapsedSecs)}
              </div>
              <div className="text-xs text-[var(--ink-muted)] flex items-center justify-center lg:justify-start gap-1.5 mt-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                {motorState.isOn
                  ? `${motorState.autoOffMinutes} मिनट बाद अपने आप बंद होगी`
                  : canManage
                  ? "बटन दबाते ही सभी मेंबर्स को अलर्ट जाएगा"
                  : "मोटर चालू होते ही आपके फ़ोन पर अलर्ट आएगा"}
              </div>
            </div>

            {canManage ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePowerClick}
                className={`w-full sm:w-auto min-w-[260px] px-7 py-4 rounded-2xl font-extrabold text-sm tracking-wide flex items-center justify-center gap-3 transition-all duration-300 ${
                  motorState.isOn
                    ? "bg-[var(--ink-primary)] text-[var(--surface)] shadow-md"
                    : "bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                }`}
              >
                <Power className="w-5 h-5 stroke-[2.5]" />
                <span>{motorState.isOn ? "मोटर बंद करें" : "मोटर चालू करें"}</span>
              </motion.button>
            ) : (
              <div
                className={`w-full px-5 py-3.5 rounded-2xl border text-left ${
                  motorState.isOn
                    ? "bg-[var(--gold-bg)] border-[#f59e0b]/45 text-[var(--ink-primary)]"
                    : "bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-primary)]"
                }`}
              >
                <div className="text-xs font-extrabold flex items-center gap-2">
                  <AnimatedIcon
                    name="waterLevel"
                    size={20}
                    surface="clean"
                    trigger="active"
                    active={motorState.isOn}
                  />
                  {motorState.isOn
                    ? "पानी आ रहा है — जल्दी बाल्टी / टंकी भर लें!"
                    : `पानी आने का समय: ${propertyProfile.waterTiming}`}
                </div>
              </div>
            )}

            {/* Auto-off Presets (Admin only) */}
            {canManage && !motorState.isOn && (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="text-xs font-mono text-[var(--ink-muted)]">ऑटो-बंद टाइम:</span>
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => setSelectedMins(mins)}
                    className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-all ${
                      selectedMins === mins
                        ? "bg-[var(--gold-bright)] text-[#1c1b18] border-[#f59e0b]/50 shadow-sm"
                        : "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            )}

            {/* Tank Full Panic Card */}
            <div className="w-full p-3.5 rounded-2xl border border-[#f59e0b]/35 bg-[var(--gold-bg)] flex items-center justify-between gap-3 text-left">
              <div>
                <div className="text-xs font-bold text-[var(--ink-primary)] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" /> टंकी भर गई?
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  Owner को तुरंत अलार्म भेजें ताकि मोटर बंद हो
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={handleTankAlertClick}
                className="px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all whitespace-nowrap"
              >
                टंकी फुल है 🚨
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
