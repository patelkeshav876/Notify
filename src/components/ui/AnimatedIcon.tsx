"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ANIMATED_ICONS, type AnimatedIconKey } from "@/lib/animatedIcons";

export type AnimationTrigger = "hover" | "active" | "always";

interface AnimatedIconProps {
  name: AnimatedIconKey;
  size?: number;
  /** hover = animate on hover/focus/tap; active = animate only when active & visible; always = animate while visible */
  trigger?: AnimationTrigger;
  /** Used when trigger === "active" (e.g., motor running or card selected) */
  active?: boolean;
  /** auto = white tile for opaque-bg GIFs & transparent for alpha PNGs */
  surface?: "auto" | "badge" | "clean";
  rounded?: string;
  className?: string;
  alt?: string;
}

export default function AnimatedIcon({
  name,
  size = 28,
  trigger = "hover",
  active = false,
  surface = "auto",
  rounded = "rounded-xl",
  className = "",
  alt,
}: AnimatedIconProps) {
  const asset = ANIMATED_ICONS[name];
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLSpanElement>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [tapped, setTapped] = useState(false);
  const [gifLoaded, setGifLoaded] = useState(false);
  const [gifError, setGifError] = useState(false);
  const [stillError, setStillError] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setInView(entries[0].isIntersecting);
        }
      },
      { rootMargin: "80px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => {
      setTabVisible(!document.hidden);
    };
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const isGif = asset.format === "gif" && !gifError;
  const shouldPlay =
    !prefersReducedMotion &&
    tabVisible &&
    (trigger === "always"
      ? inView
      : trigger === "active"
      ? (active && inView) || hovered || tapped
      : hovered || tapped);

  const handleTap = () => {
    if (prefersReducedMotion) return;
    setTapped(true);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => setTapped(false), 2400);
  };

  const useBadgeSurface =
    surface === "badge" || (surface === "auto" && asset.hasOpaqueBg);

  const paddingPx = useBadgeSurface ? Math.max(2, Math.round(size * 0.1)) : 0;
  const label = alt || asset.label;
  const stillSource = stillError ? asset.fallbackSrc : asset.stillSrc;

  return (
    <motion.span
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onPointerDown={handleTap}
      whileHover={
        prefersReducedMotion
          ? undefined
          : asset.format === "png"
          ? { scale: 1.09, rotate: -3 }
          : { scale: 1.04 }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      style={{
        width: size,
        height: size,
        padding: paddingPx,
      }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none overflow-hidden ${rounded} ${
        useBadgeSurface
          ? "bg-white dark:bg-[#faf8f4] border border-black/10 dark:border-white/20 shadow-sm"
          : ""
      } ${className}`}
    >
      {/* Lightweight Static / Idle Poster (zero layout shift) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={stillSource}
        alt={label}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (!stillError && stillSource !== asset.fallbackSrc) {
            setStillError(true);
          }
        }}
        className={`w-full h-full object-contain pointer-events-none transition-opacity duration-200 ${
          isGif && shouldPlay && gifLoaded ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Animated GIF Layer (lazy-mounted & cleanly paused when idle / hidden / reduced-motion) */}
      {isGif && shouldPlay && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset.animatedSrc}
          alt=""
          aria-hidden="true"
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          onLoad={() => setGifLoaded(true)}
          onError={() => setGifError(true)}
          style={{ padding: paddingPx }}
          className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-200 ${
            gifLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </motion.span>
  );
}
