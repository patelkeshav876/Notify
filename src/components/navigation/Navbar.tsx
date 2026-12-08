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
    { label: "पानी", href: "#" },
    { label: "शिकायत", href: "#complaints" },
    { label: "किराया", href: "#rent" },
    { label: "ID पेपर", href: "#documents" },
    { label: "सूचना", href: "#notices" },
  ];

  const mobileTabs = [
    { id: "#", label: "पानी", icon: Droplet },
    { id: "#complaints", label: "शिकायत", icon: Wrench },
    { id: "#rent", label: "किराया", icon: IndianRupee },
    { id: "#documents", label: "ID", icon: ShieldCheck },
    { id: "#notices", label: "सूचना", icon: Megaphone },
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
        <div className="max-w-4xl mx-auto flex items-center justify-between rounded-full border border-[rgba(28,27,24,0.09)] bg-white/[0.96] backdrop-blur-xl px-3.5 py-2 shadow-[0_6px_20px_rgba(28,27,24,0.05)] pointer-events-auto">
          <a href="#" className="flex items-center gap-2.5 group pl-0.5">
            <AppLogo
              size={34}
              className="shadow-[0_2px_10px_rgba(217,83,56,0.18)] rounded-[10px] group-hover:scale-105 transition-transform"
            />
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#1c1b18]">
              Jal<span className="text-[#d95338]">Griha</span>
            </span>
          </a>

          {/* Navigation Tabs */}
          <div className="hidden md:block">
            <SlideTabs tabs={navTabs} />
          </div>

          <div className="flex items-center gap-2 pr-1">
            <button
              onClick={handleAuthClick}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#f2efe9] hover:bg-[#e9e4db] border border-[rgba(28,27,24,0.1)] text-[#1c1b18] transition-all"
            >
              {userLabel ? (
                <>
                  <span className="max-w-[90px] truncate">{userLabel}</span>
                  <LogOut className="w-3.5 h-3.5 text-[#d95338]" />
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-[#d95338]" />
                  <span>लॉगिन</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Dock */}
      <nav className="md:hidden fixed bottom-4 left-3 right-3 z-40 flex items-center justify-around rounded-full border border-[rgba(28,27,24,0.09)] bg-white/[0.96] backdrop-blur-xl p-1.5 shadow-[0_6px_20px_rgba(28,27,24,0.05)]">
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeMobile === item.id;
          return (
            <a
              key={item.id}
              href={item.id}
              onClick={() => setActiveMobile(item.id)}
              className={`relative flex flex-col items-center justify-center px-3 py-1.5 rounded-full text-[10px] font-bold transition-colors ${
                isActive ? "text-white" : "text-[#6e6a61] hover:text-[#1c1b18]"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobileDockPill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#d95338] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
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
