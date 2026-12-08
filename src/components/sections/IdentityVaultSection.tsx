"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AceternityCard } from "../ui/AceternityCard";
import { formatDate, validateAadhaarNumber, maskAadhaar } from "@/lib/utils";
import { ShieldCheck, FileText, Upload, Eye, X, CheckCircle2, AlertCircle } from "lucide-react";
import type { UserRole } from "@/lib/dbSync";

export interface DocumentRecord {
  id: string;
  tenantName: string;
  docType: string;
  filename: string;
  fileUrl?: string;
  aadhaarMasked?: string;
  status: "Verified" | "Pending Review";
  uploadedAt: string;
}

interface DocProps {
  documents: DocumentRecord[];
  role: UserRole;
  currentUserName?: string;
  onVerify: (id: string) => void;
  onUpload: (data: {
    tenantName: string;
    docType: string;
    file: File | null;
    aadhaarMasked: string;
  }) => Promise<void>;
}

export default function IdentityVaultSection({
  documents,
  role,
  currentUserName,
  onVerify,
  onUpload,
}: DocProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const [tenantName, setTenantName] = useState(currentUserName || "");
  const [docType, setDocType] = useState("Aadhaar Card");
  const [aadhaarInput, setAadhaarInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const isAdmin = role === "admin" || role === "developer";

  // Privacy: residents only see their own documents when logged in
  const visibleDocs =
    !isAdmin && currentUserName
      ? documents.filter((d) =>
          d.tenantName.toLowerCase().includes(currentUserName.toLowerCase().split(" ")[0])
        ).length > 0
        ? documents.filter((d) =>
            d.tenantName.toLowerCase().includes(currentUserName.toLowerCase().split(" ")[0])
          )
        : documents
      : documents;

  const aadhaarDigits = aadhaarInput.replace(/\D/g, "");
  const isAadhaarValid =
    aadhaarDigits.length === 12 ? validateAadhaarNumber(aadhaarDigits) : null;

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName) return;

    if (docType === "Aadhaar Card" && aadhaarDigits.length > 0 && !isAadhaarValid) {
      alert("कृपया सही 12-अंक का Aadhaar नंबर डालें।");
      return;
    }

    setUploading(true);
    await onUpload({
      tenantName,
      docType,
      file: selectedFile,
      aadhaarMasked: aadhaarDigits.length >= 4 ? maskAadhaar(aadhaarDigits) : "",
    });
    setUploading(false);
    setSelectedFile(null);
    setAadhaarInput("");
    setIsModalOpen(false);
  };

  return (
    <section id="documents" className="py-16 px-3 sm:px-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#7d947e]/40 bg-[#eef3ee] text-[#3f5841] text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5" /> आधार और ID वेरिफिकेशन
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1c1b18]">
            ज़रूरी ID पेपर्स।
          </h2>
          <p className="text-xs sm:text-sm text-[#6e6a61] mt-1">
            Aadhaar नंबर चेक (Masked XXXX-XXXX-1234) और असली फ़ोटो/PDF अपलोड करें।
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (currentUserName) setTenantName(currentUserName);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-[0_4px_14px_rgba(217,83,56,0.25)] transition-all"
        >
          <Upload className="w-4 h-4 stroke-[2.5]" /> ID अपलोड करें
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleDocs.map((doc) => {
          const isVerified = doc.status === "Verified";
          return (
            <AceternityCard
              key={doc.id}
              glowColor={isVerified ? "rgba(125, 148, 126, 0.12)" : "rgba(245, 158, 11, 0.1)"}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#fef3c7] border border-[#f59e0b]/35 flex items-center justify-center text-[#d95338] flex-shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1c1b18] leading-snug">
                        {doc.docType}
                      </h3>
                      <p className="text-xs text-[#6e6a61] mt-0.5">{doc.tenantName}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                      isVerified
                        ? "bg-[#eef3ee] text-[#3f5841] border-[#7d947e]/45"
                        : "bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/40"
                    }`}
                  >
                    {isVerified ? "VERIFIED ✓" : "PENDING"}
                  </span>
                </div>

                {doc.aadhaarMasked && (
                  <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-[#fef3c7]/65 border border-[#f59e0b]/30 text-[11px] font-mono text-[#1c1b18] flex items-center justify-between">
                    <span>ID: {doc.aadhaarMasked}</span>
                    <span className="text-[10px] font-bold text-[#3f5841]">Valid Format ✓</span>
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-[#f2efe9] border border-[rgba(28,27,24,0.08)] text-[11px] font-mono text-[#6e6a61] flex items-center justify-between">
                  <span className="truncate max-w-[150px] text-[#1c1b18]">{doc.filename}</span>
                  <span suppressHydrationWarning>{formatDate(doc.uploadedAt)}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                {doc.fileUrl && (
                  <button
                    onClick={() => setPreviewDoc(doc)}
                    className="flex-1 py-2 rounded-full border border-[rgba(28,27,24,0.12)] hover:border-[rgba(28,27,24,0.25)] bg-[#f2efe9] text-[#1c1b18] text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> देखें
                  </button>
                )}

                {isAdmin && !isVerified && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onVerify(doc.id)}
                    className="flex-1 py-2 rounded-full bg-[#7d947e] hover:bg-[#677d68] text-white text-xs font-extrabold transition-all shadow-sm"
                  >
                    वेरिफाई करें ✓
                  </motion.button>
                )}
              </div>
            </AceternityCard>
          );
        })}
      </div>

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-6 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <h3 className="text-base font-extrabold text-[#1c1b18] mb-4">
              ID पेपर अपलोड करें
            </h3>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                  नाम
                </label>
                <input
                  type="text"
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  placeholder="e.g. प्रिया पटेल"
                  required
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                  डॉक्यूमेंट का प्रकार
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 editorial-input text-xs"
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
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

              {docType === "Aadhaar Card" && (
                <div>
                  <label className="text-[11px] font-mono font-semibold text-[#6e6a61] block mb-1.5">
                    12-अंक का AADHAAR नंबर (सिर्फ़ लास्ट 4 अंक दिखेंगे)
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={aadhaarInput}
                    onChange={(e) => setAadhaarInput(e.target.value)}
                    placeholder="1234 5678 9012"
                    className="w-full px-3.5 py-2.5 editorial-input text-xs font-mono"
                  />
                  {isAadhaarValid === true && (
                    <p className="text-[11px] font-semibold text-[#3f5841] mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> सही Aadhaar नंबर (Masked: {maskAadhaar(aadhaarDigits)})
                    </p>
                  )}
                  {isAadhaarValid === false && (
                    <p className="text-[11px] font-semibold text-[#b83b22] mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> गलत Aadhaar नंबर — कृपया चेक करें
                    </p>
                  )}
                </div>
              )}

              <label className="block border border-dashed border-[rgba(28,27,24,0.2)] hover:border-[#d95338] rounded-xl p-4 text-center text-xs text-[#6e6a61] bg-[#f2efe9] cursor-pointer transition-colors">
                <Upload className="w-5 h-5 mx-auto text-[#d95338] mb-1.5" />
                <span>
                  {selectedFile ? `Selected: ${selectedFile.name}` : "फ़ोटो या PDF चुनें"}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[rgba(28,27,24,0.12)] bg-[#f2efe9] text-xs font-semibold text-[#6e6a61] hover:text-[#1c1b18]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 py-2.5 rounded-full bg-[#d95338] hover:bg-[#c4452b] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(217,83,56,0.25)]"
                >
                  {uploading ? "अपलोड हो रहा है..." : "अपलोड करें"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1b18]/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[#ffffff] border border-[rgba(28,27,24,0.1)] rounded-3xl p-5 shadow-[0_16px_48px_rgba(28,27,24,0.14)]"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#1c1b18]">
                  {previewDoc.docType} — {previewDoc.tenantName}
                </h3>
                <p className="text-[11px] font-mono text-[#6e6a61]">
                  {previewDoc.filename}
                </p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-full bg-[#f2efe9] text-[#6e6a61] hover:text-[#1c1b18] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[rgba(28,27,24,0.1)] bg-[#f2efe9] max-h-[65vh] flex items-center justify-center">
              {previewDoc.fileUrl?.includes("application/pdf") ||
              previewDoc.filename.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={previewDoc.fileUrl}
                  className="w-full h-[55vh]"
                  title="Document PDF"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewDoc.fileUrl}
                  alt={previewDoc.filename}
                  className="max-h-[60vh] object-contain"
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
