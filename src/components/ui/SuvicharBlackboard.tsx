"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Sparkles, Pencil, Check, X } from "lucide-react";
import {
  DAILY_SUVICHAR_QUOTES,
  getDayIndexForDate,
  type DailyQuote,
} from "@/lib/dailyQuotes";

const CUSTOM_QUOTE_KEY = "jg_custom_suvichar_v1";

function splitGraphemes(text: string): string[] {
  if (
    typeof Intl !== "undefined" &&
    "Segmenter" in Intl &&
    typeof (Intl as unknown as { Segmenter?: unknown }).Segmenter === "function"
  ) {
    const SegmenterCtor = (
      Intl as unknown as {
        Segmenter: new (
          locale: string,
          opts: { granularity: "grapheme" }
        ) => { segment: (input: string) => Iterable<{ segment: string }> };
      }
    ).Segmenter;
    const segmenter = new SegmenterCtor("hi", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

interface SuvicharBlackboardProps {
  isAdmin?: boolean;
}

export default function SuvicharBlackboard({
  isAdmin = false,
}: SuvicharBlackboardProps) {
  const prefersReducedMotion = useReducedMotion();
  const boardRef = useRef<HTMLDivElement>(null);

  const [quoteIdx, setQuoteIdx] = useState<number>(() => getDayIndexForDate());
  const [customQuote, setCustomQuote] = useState<DailyQuote | null>(null);
  const [todayLabel, setTodayLabel] = useState<string>("");

  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [writtenCount, setWrittenCount] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);

  // Admin inline edit state
  const [isEditing, setIsEditing] = useState(false);
  const [draftHindi, setDraftHindi] = useState("");
  const [draftTagline, setDraftTagline] = useState("");

  useEffect(() => {
    try {
      const now = new Date();
      setTodayLabel(
        now.toLocaleDateString("hi-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
      const raw = localStorage.getItem(CUSTOM_QUOTE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DailyQuote;
        if (parsed?.hindi) {
          setCustomQuote(parsed);
        }
      }
    } catch {}
  }, []);

  const activeQuote: DailyQuote =
    customQuote || DAILY_SUVICHAR_QUOTES[quoteIdx] || DAILY_SUVICHAR_QUOTES[0];

  const graphemes = useMemo(
    () => splitGraphemes(activeQuote.hindi),
    [activeQuote.hindi]
  );

  // Trigger chalk handwriting cleanly once the Notices section enters view
  useEffect(() => {
    const el = boardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHasEnteredView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEnteredView(true);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Character-by-character live chalk writing timer
  useEffect(() => {
    if (!hasEnteredView) return;

    if (prefersReducedMotion) {
      setWrittenCount(graphemes.length);
      return;
    }

    setWrittenCount(0);
    let idx = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      idx += 1;
      setWrittenCount(idx);
      if (idx < graphemes.length) {
        const ch = graphemes[idx - 1];
        const delay =
          ch === " "
            ? 24
            : ch === "।" || ch === "—" || ch === ","
            ? 140
            : 38;
        timer = setTimeout(tick, delay);
      }
    };

    timer = setTimeout(tick, 180);
    return () => clearTimeout(timer);
  }, [hasEnteredView, graphemes, replaySeed, prefersReducedMotion]);

  const isWriting = hasEnteredView && writtenCount < graphemes.length && !prefersReducedMotion;
  const isFinished = writtenCount >= graphemes.length;
  const visibleText = useMemo(
    () => graphemes.slice(0, writtenCount).join(""),
    [graphemes, writtenCount]
  );

  const handleReplay = () => {
    setHasEnteredView(true);
    setReplaySeed((s) => s + 1);
  };

  const handleNextQuote = () => {
    setCustomQuote(null);
    setQuoteIdx((prev) => (prev + 1) % DAILY_SUVICHAR_QUOTES.length);
    setHasEnteredView(true);
    setReplaySeed((s) => s + 1);
  };

  const openEditor = () => {
    setDraftHindi(activeQuote.hindi);
    setDraftTagline(activeQuote.tagline);
    setIsEditing(true);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftHindi.trim();
    if (!cleaned) return;
    const saved: DailyQuote = {
      id: "custom-" + Date.now(),
      hindi: cleaned,
      tagline: draftTagline.trim() || "हॉस्टल सुविचार बोर्ड",
    };
    setCustomQuote(saved);
    try {
      localStorage.setItem(CUSTOM_QUOTE_KEY, JSON.stringify(saved));
    } catch {}
    setIsEditing(false);
    setHasEnteredView(true);
    setReplaySeed((s) => s + 1);
  };

  const handleResetAuto = () => {
    setCustomQuote(null);
    try {
      localStorage.removeItem(CUSTOM_QUOTE_KEY);
    } catch {}
    setIsEditing(false);
    setHasEnteredView(true);
    setReplaySeed((s) => s + 1);
  };

  return (
    <div ref={boardRef} className="mb-8">
      {/* Authentic Teak Wood Frame */}
      <div
        className="relative rounded-[24px] p-[7px] sm:p-[9px] shadow-[0_12px_32px_rgba(28,27,24,0.18)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
        style={{
          background:
            "linear-gradient(135deg, #9a6739 0%, #7a4e26 45%, #5c391a 100%)",
        }}
      >
        {/* Inner Chalkboard Slate Surface */}
        <div
          className="relative rounded-[18px] px-5 pt-5 pb-7 sm:px-7 sm:pt-6 sm:pb-8 overflow-hidden border border-black/40"
          style={{
            background:
              "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.06) 0%, transparent 55%), radial-gradient(circle at 82% 80%, rgba(255,255,255,0.04) 0%, transparent 50%), linear-gradient(155deg, #1d3228 0%, #15251e 55%, #0f1c16 100%)",
            boxShadow: "inset 0 2px 24px rgba(0, 0, 0, 0.55)",
          }}
        >
          {/* Subtle Chalk Dust Texture Streaks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-20"
            style={{
              background:
                "radial-gradient(ellipse at 30% 100%, rgba(255,255,255,0.35), transparent 65%), radial-gradient(ellipse at 75% 100%, rgba(253,230,138,0.22), transparent 60%)",
            }}
          />

          {/* Top Chalkboard Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/15">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-chalk text-base sm:text-lg font-bold text-[#fde68a] tracking-wide">
                <Sparkles className="w-4 h-4 text-[#fde68a]" />
                <span>आज का सुविचार</span>
              </span>
              {todayLabel && (
                <span
                  suppressHydrationWarning
                  className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-white/10 text-[#e2e8e0] border border-white/15"
                >
                  {todayLabel}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReplay}
                title="फिर से चॉक से लिखें"
                aria-label="Replay chalk writing"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-[#f4f7f2] border border-white/15 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">फिर लिखें</span>
              </button>

              <button
                type="button"
                onClick={handleNextQuote}
                title="अगला सुविचार देखें"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fde68a]/15 hover:bg-[#fde68a]/25 text-[11px] font-bold text-[#fde68a] border border-[#fde68a]/30 transition-colors"
              >
                <span>अगला</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={openEditor}
                  title="Edit Suvichar"
                  aria-label="Edit Suvichar"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-[#f4f7f2] border border-white/15 transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  <span className="hidden sm:inline">Edit</span>
                </button>
              )}
            </div>
          </div>

          {/* Chalk Writing Stage */}
          {isEditing ? (
            <form onSubmit={handleSaveCustom} className="relative z-10 space-y-3">
              <div>
                <label className="text-[10px] font-mono uppercase text-[#fde68a] block mb-1">
                  आज का सुविचार लिखें
                </label>
                <textarea
                  rows={2}
                  required
                  value={draftHindi}
                  onChange={(e) => setDraftHindi(e.target.value)}
                  placeholder="यहाँ हिंदी या हिंग्लिश में सुविचार लिखें..."
                  className="w-full rounded-xl bg-black/35 border border-white/25 px-3.5 py-2.5 font-chalk text-base text-[#f8faf7] placeholder:text-white/40 focus:outline-none focus:border-[#fde68a]"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                <input
                  type="text"
                  value={draftTagline}
                  onChange={(e) => setDraftTagline(e.target.value)}
                  placeholder="टैगलाइन (जैसे: गोकुलधाम सुविचार बोर्ड)"
                  className="flex-1 rounded-xl bg-black/35 border border-white/25 px-3.5 py-2 text-xs font-mono text-[#e2e8e0] placeholder:text-white/40 focus:outline-none focus:border-[#fde68a]"
                />
                <div className="flex items-center gap-1.5">
                  {customQuote && (
                    <button
                      type="button"
                      onClick={handleResetAuto}
                      className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white/85"
                    >
                      Auto Daily
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    aria-label="Cancel edit"
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#fde68a] text-[#1c1b18] text-xs font-extrabold"
                  >
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="relative z-10">
              {/* CSS Grid overlap reserves final wrapped height -> zero layout shift */}
              <div className="grid">
                <p
                  aria-hidden="true"
                  className="col-start-1 row-start-1 font-chalk text-xl sm:text-2xl md:text-[26px] leading-relaxed sm:leading-relaxed invisible select-none pointer-events-none"
                >
                  “{activeQuote.hindi}”
                </p>

                <p
                  className="col-start-1 row-start-1 font-chalk text-xl sm:text-2xl md:text-[26px] leading-relaxed sm:leading-relaxed text-[#f7faf4]"
                  style={{
                    textShadow:
                      "0 0 2px rgba(255,255,255,0.45), 1px 1px 3px rgba(0,0,0,0.65)",
                  }}
                >
                  <span>“{visibleText}</span>
                  {isFinished && <span>”</span>}
                  {isWriting && (
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        rotate: [-16, 4, -12],
                        y: [0, -3, 1],
                      }}
                      transition={{
                        duration: 0.28,
                        repeat: Infinity,
                        repeatType: "reverse",
                      }}
                      className="inline-flex items-center ml-1 align-middle"
                    >
                      {/* Miniature Chalk Stick Tip */}
                      <span
                        className="inline-block w-2 h-5 rounded-sm bg-gradient-to-b from-[#ffffff] via-[#f1f5f9] to-[#cbd5e1] shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                        style={{ transformOrigin: "bottom center" }}
                      />
                    </motion.span>
                  )}
                </p>
              </div>

              {/* Pastel Chalk Tagline Attribution */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isFinished ? 1 : 0,
                  y: isFinished ? 0 : 4,
                }}
                transition={{ duration: 0.35 }}
                className="mt-3 flex flex-wrap items-center justify-between gap-2"
              >
                <span
                  className="font-chalk text-sm sm:text-base text-[#a7f3d0]"
                  style={{
                    textShadow: "0 0 2px rgba(167,243,208,0.35)",
                  }}
                >
                  — {activeQuote.tagline}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                  {customQuote ? "Owner Custom Board" : "Daily Chalkboard"}
                </span>
              </motion.div>
            </div>
          )}

          {/* Wooden Chalk Ledge Accents at Bottom Edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-5 flex items-center gap-2 opacity-85"
          >
            <span className="w-7 h-1.5 rounded-full bg-[#f8fafc] shadow-sm -rotate-1" />
            <span className="w-5 h-1.5 rounded-full bg-[#fde047] shadow-sm rotate-2" />
            <span className="w-8 h-2 rounded-sm bg-[#6b4423] border border-black/30 ml-2" />
          </div>
        </div>
      </div>
    </div>
  );
}
