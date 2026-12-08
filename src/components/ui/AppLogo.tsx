"use client";

import React from "react";

interface AppLogoProps {
  size?: number;
  className?: string;
}

export default function AppLogo({ size = 34, className = "" }: AppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="JalGriha Logo"
    >
      <defs>
        <linearGradient id="jgBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#faf8f4" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="jgWarm" x1="14" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d95338" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="jgDrop" x1="32" y1="22" x2="32" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>

      {/* Warm Editorial Squircle Badge */}
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#jgBg)" />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="17.25"
        stroke="#1c1b18"
        strokeOpacity="0.12"
        strokeWidth="1.5"
      />

      {/* Minimalist Smart Home Roof Chevron */}
      <path
        d="M15 30L32 15L49 30"
        stroke="url(#jgWarm)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Water Droplet Core */}
      <path
        d="M32 24C32 24 22.5 34.8 22.5 41C22.5 46.25 26.75 50.5 32 50.5C37.25 50.5 41.5 46.25 41.5 41C41.5 34.8 32 24 32 24Z"
        fill="url(#jgDrop)"
      />

      {/* Inner Shine */}
      <path
        d="M27.5 38.5C27.1 40.5 27.6 42.6 29.1 44"
        stroke="#ffffff"
        strokeOpacity="0.85"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Warm Amber Dot */}
      <circle cx="48" cy="17" r="3.4" fill="#d95338" />
    </svg>
  );
}
