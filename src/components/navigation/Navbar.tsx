"use client";

import React, { useState, useEffect } from "react";
import {
  Droplet,
  Wrench,
  IndianRupee,
  ShieldCheck,
  Megaphone,
  LogIn,
  LogOut,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { SlideTabs } from "../ui/SlideTabs";
import AppLogo from "../ui/AppLogo";
import AnimatedIcon from "../ui/AnimatedIcon";
import { motion, AnimatePresence } from "framer-motion";
import { applyTheme, getStoredTheme, type ThemeMode } from "@/lib/theme";

export default function Navbar() {
  const [activeMobile, setActiveMobile] = useState("#");
  const [userLabel, setUserLabel] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  useEffect(() => {
    const initialTheme = getStoredTheme();
    setTheme(initialTheme);
    applyTheme(initialTheme);

    const onThemeSync = (e: Event) => {
      const next = (e as CustomEvent<ThemeMode>).detail;
      if (next === "light" || next === "dark") setTheme(next);
    };
    window.addEventListener("jg-theme-sync", onThemeSync);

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
    return () => {
      window.removeEventListener("jg-theme-sync", onThemeSync);
      window.removeEventListener("jg-auth-sync", readUser);
    };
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
      setConfirmLogoutOpen(true);
    } else {
      window.dispatchEvent(new Event("jg-open-auth"));
    }
  };

  const handleConfirmLogout = () => {
    setConfirmLogoutOpen(false);
    window.dispatchEvent(new Event("jg-logout"));
  };

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <>
      {/* Top Floating Capsule */}
      <header className="fixed top-3 sm:top-4 left-0 right-0 z-40 px-3 sm:px-4 pointer-events-none">
        <div className="max-w-4xl mx-auto flex items-center justify-between rounded-full border border-[var(--border-nav)] bg-[var(--surface-nav)] backdrop-blur-xl px-3.5 py-2 shadow-[var(--shadow-nav)] pointer-events-auto transition-colors duration-300">
          <a href="#" className="flex items-center gap-2.5 group pl-0.5">
            <AppLogo
              size={34}
              className="shadow-[0_2px_10px_rgba(217,83,56,0.18)] rounded-[10px] group-hover:scale-105 transition-transform"
            />
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-[var(--ink-primary)]">
              Jal<span className="text-[var(--accent-terracotta)]">Griha</span>
            </span>
          </a>

          {/* Navigation Tabs */}
          <div className="hidden md:block">
            <SlideTabs tabs={navTabs} />
          </div>

          <div className="flex items-center gap-2 pr-1">
            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-hairline)] text-[var(--ink-primary)] transition-all"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-[#f59e0b]" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--ink-primary)]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleAuthClick}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-hairline)] text-[var(--ink-primary)] transition-all"
            >
              {userLabel ? (
                <>
                  <AnimatedIcon name="userProfile" size={16} surface="clean" trigger="hover" />
                  <span className="max-w-[85px] truncate">{userLabel}</span>
                  <LogOut className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                </>
              ) : (
                <>
                  <AnimatedIcon name="userProfile" size={16} surface="clean" trigger="hover" />
                  <span>लॉगिन</span>
                  <LogIn className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Dock */}
      <nav className="md:hidden fixed bottom-4 left-3 right-3 z-40 flex items-center justify-around rounded-full border border-[var(--border-nav)] bg-[var(--surface-nav)] backdrop-blur-xl p-1.5 shadow-[var(--shadow-nav)] transition-colors duration-300">
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const isActive = activeMobile === item.id;
          return (
            <a
              key={item.id}
              href={item.id}
              onClick={() => setActiveMobile(item.id)}
              className={`relative flex flex-col items-center justify-center px-3 py-1.5 rounded-full text-[10px] font-bold transition-colors ${
                isActive
                  ? "text-white"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobileDockPill"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[var(--accent-terracotta)] shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                />
              )}
              <Icon className="relative z-10 w-4 h-4 mb-0.5" />
              <span className="relative z-10">{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {confirmLogoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-scrim)] backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-confirm-title"
              className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border-hairline)] rounded-3xl p-6 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[var(--gold-bg)] border border-[#f59e0b]/40 flex items-center justify-center shrink-0">
                    <AnimatedIcon name="userProfile" size={24} surface="clean" trigger="hover" />
                  </div>
                  <div>
                    <h3
                      id="logout-confirm-title"
                      className="text-base font-extrabold text-[var(--ink-primary)]"
                    >
                      Are you sure you want to log out?
                    </h3>
                    {userLabel && (
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        Signed in as <span className="font-semibold text-[var(--ink-primary)]">{userLabel}</span>
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmLogoutOpen(false)}
                  aria-label="Close confirmation"
                  className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={() => setConfirmLogoutOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink-primary)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
                >
                  Yes, Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
