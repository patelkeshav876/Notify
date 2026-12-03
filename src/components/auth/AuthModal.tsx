"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { LogIn, UserPlus, X, Shield, KeyRound } from "lucide-react";
import { signInWithGoogle, type HostelProperty } from "@/lib/dbSync";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: HostelProperty[];
  onLogin: (identifier: string, password: string) => Promise<boolean>;
  onSignupResident: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    propertyId: string;
    room: string;
  }) => Promise<void>;
}

export default function AuthModal({
  isOpen,
  onClose,
  properties,
  onLogin,
  onSignupResident,
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "signup">("login");

  // Login fields
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Signup fields (Resident / Student only)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [room, setRoom] = useState("");
  const [propertyId, setPropertyId] = useState(properties[0]?.id || "default-property");
  const [signupPass, setSignupPass] = useState("");

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    const ok = await onLogin(identifier, password);
    setLoading(false);
    if (ok) {
      setIdentifier("");
      setPassword("");
      onClose();
    } else {
      setErrorMsg("Email/Phone ya Password galat hai. Dobara check karein.");
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!name || !email || !signupPass) return;
    setLoading(true);
    await onSignupResident({
      name,
      email,
      phone,
      password: signupPass,
      propertyId: propertyId || properties[0]?.id || "default-property",
      room: room || "Room 101",
    });
    setLoading(false);
    onClose();
  };

  const quickFill = (em: string, pw: string) => {
    setIdentifier(em);
    setPassword(pw);
    setErrorMsg("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                {tab === "login" ? "Account Login Karein" : "Naya Account Banayein"}
              </h3>
              <p className="text-[11px] text-slate-400">
                {tab === "login"
                  ? "Apna phone/email aur password daalein"
                  : "Hostel / Flat resident ke liye naya account"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.06] text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switch */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-white/[0.04] border border-white/[0.08] mb-5">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setErrorMsg("");
            }}
            className={`py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              tab === "login" ? "bg-white text-black" : "text-slate-400 hover:text-white"
            }`}
          >
            <LogIn className="w-3.5 h-3.5" /> Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("signup");
              setErrorMsg("");
            }}
            className={`py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              tab === "signup" ? "bg-white text-black" : "text-slate-400 hover:text-white"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Sign Up (Resident)
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Continue with Google Button */}
        <button
          type="button"
          disabled={loading}
          onClick={async () => {
            setErrorMsg("");
            setLoading(true);
            const res = await signInWithGoogle();
            if (!res.ok) {
              setLoading(false);
              setErrorMsg(res.error || "Google Login shuru nahi ho saka.");
            }
          }}
          className="w-full mb-4 py-2.5 px-4 rounded-full bg-white hover:bg-slate-100 text-black text-xs font-extrabold flex items-center justify-center gap-2.5 shadow-md transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Google se Continue Karein</span>
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1 bg-white/[0.08]" />
          <span className="text-[10px] font-mono text-slate-500">YA EMAIL / PHONE SE</span>
          <div className="h-px flex-1 bg-white/[0.08]" />
        </div>

        {tab === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                EMAIL YA PHONE NUMBER
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. owner@jalgriha.in"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                PASSWORD
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Apna password daalein"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-extrabold transition-all"
            >
              {loading ? "Checking..." : "Login Karein"}
            </button>

            {/* Quick Test Accounts Helper */}
            <div className="pt-3 border-t border-white/[0.06]">
              <p className="text-[10px] font-mono text-slate-500 mb-2 flex items-center gap-1">
                <Shield className="w-3 h-3" /> TEST KARNE KE LIYE TAP KAREIN:
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => quickFill("patelkeshav876@gmail.com", "dev1234")}
                  className="px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-[10px] font-bold text-violet-300"
                >
                  🛠️ Developer
                </button>
                <button
                  type="button"
                  onClick={() => quickFill("owner@jalgriha.in", "owner1234")}
                  className="px-2.5 py-1 rounded-full bg-acid/15 border border-acid/30 text-[10px] font-bold text-acid"
                >
                  👑 Owner (Admin)
                </button>
                <button
                  type="button"
                  onClick={() => quickFill("rohan@jalgriha.in", "user1234")}
                  className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-bold text-cyan-300"
                >
                  👤 Resident (Student)
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-3.5">
            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1">
                APNA HOSTEL / BUILDING CHUNEIN
              </label>
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.propertyName} ({p.houseType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  POORA NAAM
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aman Gupta"
                  className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  ROOM / BED NO.
                </label>
                <input
                  type="text"
                  required
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="e.g. Room 204"
                  className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  PHONE NUMBER
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  EMAIL ID
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aman@gmail.com"
                  className="w-full px-3 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1">
                NAYA PASSWORD SET KAREIN
              </label>
              <input
                type="password"
                required
                value={signupPass}
                onChange={(e) => setSignupPass(e.target.value)}
                placeholder="Kam se kam 4 akshar"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold transition-all"
            >
              {loading ? "Account ban raha hai..." : "Account Banayein aur Login Karein"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
