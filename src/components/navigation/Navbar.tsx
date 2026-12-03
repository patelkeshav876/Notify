"use client";

import React, { useState, useEffect } from "react";
import { Droplet, Wrench, IndianRupee, ShieldCheck, Megaphone, LogIn, LogOut } from "lucide-react";
import { SlideTabs } from "../ui/SlideTabs";
import AppLogo from "../ui/AppLogo";
import { motion } from "framer-motion";

export default function Navbar() {
  const [activeMobile, setActiveMobile] = useState("#");
  const [userLabel, setUserLabel] = useState<string | null>(null);

  useEffect(() => {
    const readUser = () => {
      try {
        const raw = localStorage.getItem("jg_logged_user");
        if (raw) {
          const u = JSON.parse(raw);
          setUserLabel(u.name || u.email || "Account");
        } else {
          setUserLabel(null);
        }
      } catch {
        setUserLabel(null);
      }
    };
    readUser();
    window.addEventListener("jg-auth-sync", readUser);
    return () => window.removeEventListener("jg-auth-sync", readUser);
  }, []);

  const navTabs = [
    { label: "Paani", href: "#" },
    { label: "Shikayat", href: "#complaints" },
    { label: "Kiraya", href: "#rent" },
    { label: "ID Papers", href: "#documents" },
    { label: "Soochna", href: "#notices" },
  ];

  const mobileTabs = [
    { id: "#", label: "Paani", icon: Droplet },
    { id: "#complaints", label: "Shikayat", icon: Wrench },
    { id: "#rent", label: "Kiraya", icon: IndianRupee },
    { id: "#documents", label: "ID", icon: ShieldCheck },
    { id: "#notices", label: "Soochna", icon: Megaphone },
  ];

  const handleAuthClick = () => {
    if (userLabel) {
      window.dispatchEvent(new Event("jg-logout"));
    } else {
      window.dispatchEvent(new Event("jg-open-auth"));
    }
  };

  return (
    <>
      {/* Top Floating Capsule */}
      <header className="fixed top-3 sm:top-4 left-0 right-0 z-40 px-3 sm:px-4 pointer-events-none">
        <div className="max-w-4xl mx-auto flex items-center justify-between rounded-full border border-white/[0.08] bg-[#0a0b10]/75 backdrop-blur-2xl px-3.5 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)] pointer-events-auto">
          <a href="#" className="flex items-center gap-2.5 group pl-0.5">
            <AppLogo
              size={34}
              className="shadow-[0_0_20px_rgba(0,240,255,0.28)] rounded-[10px] group-hover:scale-105 transition-transform"
            />
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-white">
              Jal<span className="text-cyan-glow">Griha</span>
            </span>
          </a>

          {/* Navigation Tabs */}
          <div className="hidden md:block">
            <SlideTabs tabs={navTabs} />
          </div>

          <div className="flex items-center gap-2 pr-1">
            <button
              onClick={handleAuthClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.1] text-white transition-all"
            >
              {userLabel ? (
                <>
                  <span className="max-w-[85px] truncate">{userLabel}</span>
                  <LogOut className="w-3 h-3 text-rose-400" />
                </>
              ) : (
                <>
                  <LogIn className="w-3 h-3 text-cyan-400" />
                  <span>Login</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Dock */}
      <nav className="md:hidden fixed bottom-4 left-3 right-3 z-40 flex items-center justify-around rounded-full border border-white/[0.1] bg-[#0a0b10]/85 backdrop-blur-2xl p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeMobile === item.id;
          return (
            <a
              key={item.id}
              href={item.id}
              onClick={() => setActiveMobile(item.id)}
              className={`relative flex flex-col items-center justify-center px-3 py-1.5 rounded-full text-[10px] font-semibold transition-colors ${
                isActive ? "text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobileDockPill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,0.4)]"
                />
              )}
              <Icon className="relative z-10 w-4 h-4 mb-0.5" />
              <span className="relative z-10">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
