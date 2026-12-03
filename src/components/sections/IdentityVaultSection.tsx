"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { formatDate } from "@/lib/utils";
import { ShieldCheck, FileText, Upload } from "lucide-react";
import type { UserRole } from "@/lib/dbSync";

export interface DocumentRecord {
  id: string;
  tenantName: string;
  docType: string;
  filename: string;
  status: "Verified" | "Pending Review";
  uploadedAt: string;
}

interface DocProps {
  documents: DocumentRecord[];
  role: UserRole;
  onVerify: (id: string) => void;
  onUpload: (name: string, type: string) => void;
}

export default function IdentityVaultSection({
  documents,
  role,
  onVerify,
  onUpload,
}: DocProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tenantName, setTenantName] = useState("");
  const [docType, setDocType] = useState("Aadhaar Card (Govt ID)");

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName) return;
    onUpload(tenantName, docType);
    setTenantName("");
    setIsModalOpen(false);
  };

  return (
    <section id="documents" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-400/20 bg-blue-500/10 text-blue-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Aadhaar & ID Verification
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Zaroori ID Papers.
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Aadhaar Card, College ID, Police Verification aur Rent Agreement yahan save rakhein.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_0_25px_rgba(255,255,255,0.2)] transition-all"
        >
          <Upload className="w-4 h-4 stroke-[2.5]" /> ID Upload Karein
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => {
          const isVerified = doc.status === "Verified";
          return (
            <AceternityCard
              key={doc.id}
              glowColor={isVerified ? "rgba(52, 211, 153, 0.14)" : "rgba(96, 165, 250, 0.16)"}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-400/25 flex items-center justify-center text-blue-300 flex-shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white leading-snug">
                        {doc.docType}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">{doc.tenantName}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                      isVerified
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                        : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {isVerified ? "VERIFIED ✓" : "PENDING"}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span className="truncate max-w-[160px]">{doc.filename}</span>
                  <span suppressHydrationWarning>{formatDate(doc.uploadedAt)}</span>
                </div>
              </div>

              {(role === "admin" || role === "developer") && !isVerified && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onVerify(doc.id)}
                  className="w-full mt-4 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold transition-all shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                >
                  Verify Karein ✓
                </motion.button>
              )}
            </AceternityCard>
          );
        })}
      </div>

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#0d0e14] border border-white/[0.1] rounded-3xl p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-white mb-4">
              Upload Government ID
            </h3>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  TENANT NAME
                </label>
                <input
                  type="text"
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  placeholder="e.g. Priya Patel"
                  required
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  DOCUMENT TYPE
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#14151f] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="Aadhaar Card (Govt ID)">Aadhaar Card (Govt ID)</option>
                  <option value="Passport / Voter ID">Passport / Voter ID</option>
                  <option value="College / Student ID">College / Student ID</option>
                  <option value="Police Verification Certificate">
                    Police Verification Certificate
                  </option>
                  <option value="Signed Rental Lease Agreement">
                    Signed Rental Lease Agreement
                  </option>
                </select>
              </div>

              <div className="border border-dashed border-white/[0.14] rounded-2xl p-5 text-center text-xs text-slate-400 bg-white/[0.02]">
                <Upload className="w-5 h-5 mx-auto text-cyan-400 mb-1.5" />
                <span>Attach PDF or Photo</span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-white/[0.1] text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-white text-black hover:bg-slate-200 text-xs font-extrabold"
                >
                  Upload ID
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </section>
  );
}
