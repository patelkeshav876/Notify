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
  Building2,
  DoorClosed,
  Phone,
  Mail,
  Bell,
  Pencil,
  Check,
  ChevronDown,
} from "lucide-react";
import { SlideTabs } from "../ui/SlideTabs";
import AppLogo from "../ui/AppLogo";
import AnimatedIcon from "../ui/AnimatedIcon";
import { motion, AnimatePresence } from "framer-motion";
import { applyTheme, getStoredTheme, type ThemeMode } from "@/lib/theme";
import type { AppUser } from "@/lib/dbSync";

interface AccountMeta {
  propertyName: string;
  houseType: string;
  pushEnabled: boolean;
}

export default function Navbar() {
  const [activeMobile, setActiveMobile] = useState("#");
  const [loggedUser, setLoggedUser] = useState<AppUser | null>(null);
  const [accountMeta, setAccountMeta] = useState<AccountMeta>({
    propertyName: "",
    houseType: "",
    pushEnabled: false,
  });
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [accountCardOpen, setAccountCardOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editRoom, setEditRoom] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const userLabel = loggedUser ? loggedUser.name || loggedUser.email || "Account" : null;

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
          const u = JSON.parse(raw) as AppUser;
          setLoggedUser(u);
        } else {
          setLoggedUser(null);
          setAccountCardOpen(false);
          setIsEditingProfile(false);
        }
      } catch {
        setLoggedUser(null);
      }
    };

    const readMeta = () => {
      try {
        const raw = localStorage.getItem("jg_account_meta");
        if (raw) {
          const parsed = JSON.parse(raw) as AccountMeta;
          setAccountMeta({
            propertyName: parsed.propertyName || "",
            houseType: parsed.houseType || "",
            pushEnabled: Boolean(parsed.pushEnabled),
          });
        }
      } catch {}
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAccountCardOpen(false);
        setIsEditingProfile(false);
      }
    };

    readUser();
    readMeta();
    window.addEventListener("jg-auth-sync", readUser);
    window.addEventListener("jg-account-meta-sync", readMeta);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("jg-theme-sync", onThemeSync);
      window.removeEventListener("jg-auth-sync", readUser);
      window.removeEventListener("jg-account-meta-sync", readMeta);
      window.removeEventListener("keydown", onKeyDown);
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
    if (loggedUser) {
      setIsEditingProfile(false);
      setAccountCardOpen((prev) => !prev);
    } else {
      window.dispatchEvent(new Event("jg-open-auth"));
    }
  };

  const openProfileEdit = () => {
    if (!loggedUser) return;
    setEditName(loggedUser.name || "");
    setEditRoom(loggedUser.room || "");
    setEditPhone(loggedUser.phone || "");
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    window.dispatchEvent(
      new CustomEvent("jg-update-profile", {
        detail: {
          name: editName.trim(),
          room: editRoom.trim(),
          phone: editPhone.trim(),
        },
      })
    );
    setIsEditingProfile(false);
  };

  const handleRequestLogout = () => {
    setAccountCardOpen(false);
    setIsEditingProfile(false);
    setConfirmLogoutOpen(true);
  };

  const handleConfirmLogout = () => {
    setConfirmLogoutOpen(false);
    window.dispatchEvent(new Event("jg-logout"));
  };

  const roleBadgeLabel =
    loggedUser?.role === "developer"
      ? "Developer"
      : loggedUser?.role === "admin"
      ? "Owner (Admin)"
      : "Resident";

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
              aria-expanded={loggedUser ? accountCardOpen : undefined}
              aria-label={loggedUser ? "Open quick account card" : "Open login modal"}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] border border-[var(--border-hairline)] text-[var(--ink-primary)] transition-all"
            >
              {userLabel ? (
                <>
                  <AnimatedIcon name="userProfile" size={16} surface="clean" trigger="hover" />
                  <span className="max-w-[85px] truncate">{userLabel}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--accent-terracotta)] transition-transform duration-200 ${
                      accountCardOpen ? "rotate-180" : ""
                    }`}
                  />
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

      {/* Quick Account Card Popover (when logged in) */}
      <AnimatePresence>
        {accountCardOpen && loggedUser && (
          <>
            <div
              onClick={() => {
                setAccountCardOpen(false);
                setIsEditingProfile(false);
              }}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
            />
            <div className="fixed top-[68px] sm:top-[76px] left-0 right-0 z-50 px-3 sm:px-4 pointer-events-none">
              <div className="max-w-4xl mx-auto flex justify-end">
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Quick Account Card"
                  className="pointer-events-auto w-full max-w-xs sm:max-w-sm rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 shadow-[var(--shadow-modal)] text-[var(--ink-primary)]"
                >
                  {/* Profile Card Header */}
                  <div className="flex items-start justify-between gap-2.5 pb-3.5 mb-3.5 border-b border-[var(--border-hairline)]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-[var(--gold-bg)] border border-[#f59e0b]/35 flex items-center justify-center shrink-0">
                        <AnimatedIcon name="userProfile" size={28} surface="clean" trigger="hover" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-extrabold text-[var(--ink-primary)] truncate">
                            {loggedUser.name}
                          </h3>
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                              loggedUser.role === "developer"
                                ? "bg-[var(--gold-bg)] text-[var(--gold-ink)] border-[#f59e0b]/40"
                                : loggedUser.role === "admin"
                                ? "bg-[var(--danger-bg)] text-[var(--danger-ink)] border-[var(--accent-terracotta)]/35"
                                : "bg-[var(--sage-bg)] text-[var(--sage-ink)] border-[var(--accent-sage)]/40"
                            }`}
                          >
                            {roleBadgeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3 shrink-0" />
                          <span className="truncate">{loggedUser.email}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountCardOpen(false);
                        setIsEditingProfile(false);
                      }}
                      aria-label="Close account card"
                      className="w-7 h-7 rounded-full bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {isEditingProfile ? (
                    <form onSubmit={handleSaveProfile} className="space-y-3">
                      <div>
                        <label className="text-[10px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                          NAME
                        </label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3 py-2 editorial-input text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                            ROOM / BED NO.
                          </label>
                          <input
                            type="text"
                            value={editRoom}
                            onChange={(e) => setEditRoom(e.target.value)}
                            placeholder="e.g. Room 201"
                            className="w-full px-3 py-2 editorial-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono font-semibold text-[var(--ink-muted)] block mb-1">
                            PHONE
                          </label>
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder="Phone number"
                            className="w-full px-3 py-2 editorial-input text-xs"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="flex-1 py-2 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] text-xs font-bold text-[var(--ink-muted)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-2 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1 shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                        >
                          <Check className="w-3.5 h-3.5" /> Save Info
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      {/* Quick Account Details */}
                      <div className="space-y-2 text-xs mb-4">
                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
                          <span className="text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                            <span>Hostel</span>
                          </span>
                          <span className="font-bold text-[var(--ink-primary)] truncate max-w-[165px]">
                            {accountMeta.propertyName || "Shanti Niwas & Hostel"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
                          <span className="text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                            <DoorClosed className="w-3.5 h-3.5 text-[var(--sage-ink)]" />
                            <span>Room / Bed</span>
                          </span>
                          <span className="font-mono font-bold text-[var(--ink-primary)]">
                            {loggedUser.room || "Not assigned"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
                          <span className="text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[var(--gold-ink)]" />
                            <span>Phone</span>
                          </span>
                          <span className="font-mono font-semibold text-[var(--ink-primary)]">
                            {loggedUser.phone || "Not added"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
                          <span className="text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                            <Bell className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                            <span>Phone Alerts</span>
                          </span>
                          {accountMeta.pushEnabled ? (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--sage-bg)] border border-[var(--accent-sage)]/40 text-[10px] font-mono font-bold text-[var(--sage-ink)]">
                              Enabled ✓
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => window.dispatchEvent(new Event("jg-enable-push"))}
                              className="px-2.5 py-0.5 rounded-full bg-[var(--gold-bg)] border border-[#f59e0b]/45 text-[10px] font-bold text-[var(--gold-ink)] hover:opacity-90"
                            >
                              Enable Alerts
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={openProfileEdit}
                          className="flex-1 py-2.5 rounded-full border border-[var(--border-input)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--ink-primary)] inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> Edit Info
                        </button>
                        <button
                          type="button"
                          onClick={handleRequestLogout}
                          className="flex-1 py-2.5 rounded-full bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)] inline-flex items-center justify-center gap-1.5 transition-all"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Logout
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>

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
