"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import WaterSphereCanvas from "../3d/WaterSphereCanvas";
import { SoundFx } from "@/lib/utils";
import {
  Droplet,
  Power,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Wrench,
  IndianRupee,
  Bell,
  Building2,
  Pencil,
} from "lucide-react";
import type { PropertyDetails } from "../modals/OwnerRegisterModal";
import type { UserRole } from "@/lib/dbSync";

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
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap backdrop-blur-md transition-all ${
            motorState.isOn
              ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.2)]"
              : "bg-white/[0.04] border-white/[0.08] text-slate-300 hover:border-white/20"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              motorState.isOn ? "bg-cyan-400 animate-ping" : "bg-slate-500"
            }`}
          />
          <span>Paani: {motorState.isOn ? "Motor Chalu Hai" : "Band Hai"}</span>
        </a>

        <a
          href="#complaints"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] hover:border-amber-400/40 text-xs font-medium text-slate-300 whitespace-nowrap backdrop-blur-md transition-all"
        >
          <Wrench className="w-3.5 h-3.5 text-amber-400" />
          <span>{openTicketsCount} Shikayat Pending</span>
        </a>

        <a
          href="#rent"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] hover:border-emerald-400/40 text-xs font-medium text-slate-300 whitespace-nowrap backdrop-blur-md transition-all"
        >
          <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
          <span>{pendingRentCount} Kiraya Baaki</span>
        </a>

        <button
          onClick={onEnablePush}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap backdrop-blur-md transition-all ${
            pushEnabled
              ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
              : "bg-acid/15 border-acid/40 text-acid hover:bg-acid/25"
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>
            {pushEnabled
              ? `Alerts Chalu (${subscriberCount})`
              : "Phone Alerts Chalu Karein"}
          </span>
        </button>
      </motion.div>

      {/* Main Hero Header */}
      <div className="flex flex-col items-center text-center mb-8">
        {role === "admin" && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-acid/15 border border-acid/40 text-acid text-[11px] font-mono font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5" /> Owner / Admin Account
          </div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]"
        >
          Ghar aur Hostel ka{" "}
          <span className="bg-gradient-to-r from-cyan-glow via-blue-400 to-violet-400 bg-clip-text text-transparent">
            Smart App.
          </span>
        </motion.h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-lg mx-auto mt-3">
          Paani ki motor alert, kiraya-bijli bill reminder aur shikayat — sab ek hi jagah, bina baar-baar call kiye.
        </p>

        {/* Property Summary Pill */}
        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl text-xs">
          <span className="flex items-center gap-1.5 font-bold text-white">
            <Building2 className="w-3.5 h-3.5 text-cyan-400" />
            {propertyProfile.propertyName}
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-cyan-300 font-medium">{propertyProfile.houseType}</span>
          <span className="text-slate-600 hidden sm:inline">•</span>
          <span className="text-slate-400 hidden sm:inline">
            💧 {propertyProfile.waterTiming}
          </span>
          {canManage && (
            <button
              onClick={onOpenPropertySetup}
              className="ml-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[11px] font-bold text-acid transition-colors"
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
        className="relative rounded-[2rem] border border-white/[0.08] bg-[#0b0c12]/90 backdrop-blur-2xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        <div
          className={`pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-[110px] transition-colors duration-700 ${
            motorState.isOn ? "bg-cyan-500/25" : "bg-blue-600/10"
          }`}
        />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-violet-600/10 blur-[110px]" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: 3D Water Orb */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
            <div
              className={`absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-dashed transition-colors duration-500 animate-spin-slow pointer-events-none ${
                motorState.isOn ? "border-cyan-400/40" : "border-white/[0.08]"
              }`}
            />

            <WaterSphereCanvas isMotorOn={motorState.isOn} />

            <div
              className={`mt-2 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-widest border backdrop-blur-md transition-all ${
                motorState.isOn
                  ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300 shadow-[0_0_24px_rgba(0,240,255,0.25)]"
                  : "bg-white/[0.04] border-white/[0.08] text-slate-400"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  motorState.isOn ? "bg-cyan-400 animate-ping" : "bg-slate-500"
                }`}
              />
              {motorState.isOn ? "MOTOR CHALU HAI 💧" : "MOTOR BAND HAI"}
            </div>
          </div>

          {/* Right: Simple Controls */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
                💧 Paani ki Motor
              </div>
              <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white">
                {formatTimer(elapsedSecs)}
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-center lg:justify-start gap-1.5 mt-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {motorState.isOn
                  ? `${motorState.autoOffMinutes} min baad apne aap band hogi`
                  : canManage
                  ? "Button dabate hi sabhi members ko alert jayega"
                  : "Motor chalu hote hi aapko phone par alert milega"}
              </div>
            </div>

            {canManage ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePowerClick}
                className={`w-full sm:w-auto min-w-[260px] px-7 py-4 rounded-2xl font-extrabold text-sm tracking-wide flex items-center justify-center gap-3 transition-all duration-300 shadow-2xl ${
                  motorState.isOn
                    ? "bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-[0_0_30px_rgba(244,63,94,0.4)] border border-rose-400/40"
                    : "bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-500 text-black shadow-[0_0_30px_rgba(0,240,255,0.35)] hover:brightness-110"
                }`}
              >
                <Power className="w-5 h-5 stroke-[2.5]" />
                <span>{motorState.isOn ? "MOTOR BAND KAREIN" : "MOTOR CHALU KAREIN"}</span>
              </motion.button>
            ) : (
              <div
                className={`w-full px-5 py-3.5 rounded-2xl border text-left ${
                  motorState.isOn
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-200"
                    : "bg-white/[0.03] border-white/[0.08] text-slate-300"
                }`}
              >
                <div className="text-xs font-extrabold flex items-center gap-1.5">
                  <Droplet className="w-4 h-4 text-cyan-400" />
                  {motorState.isOn
                    ? "Paani aa raha hai — jaldi balti / tanki bhar lein!"
                    : `Paani aane ka samay: ${propertyProfile.waterTiming}`}
                </div>
              </div>
            )}

            {/* Auto-off Presets (Admin only) */}
            {canManage && !motorState.isOn && (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="text-xs font-mono text-slate-500">AUTO-BAND TIME:</span>
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => setSelectedMins(mins)}
                    className={`px-3 py-1 rounded-full text-xs font-mono font-semibold border transition-all ${
                      selectedMins === mins
                        ? "bg-white text-black border-white shadow-[0_0_12px_rgba(255,255,255,0.3)]"
                        : "border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            )}

            {/* Tank Full Panic Card */}
            <div className="w-full p-3.5 rounded-2xl border border-rose-500/25 bg-rose-500/[0.07] flex items-center justify-between gap-3 text-left">
              <div>
                <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Tanki Bhar Gayi?
                </div>
                <div className="text-[11px] text-slate-400">
                  Owner ko turant alarm bhejein taaki motor band ho
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={handleTankAlertClick}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold shadow-[0_0_20px_rgba(244,63,94,0.35)] transition-all whitespace-nowrap"
              >
                Tanki Full Hai 🚨
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
