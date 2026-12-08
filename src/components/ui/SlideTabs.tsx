"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

export interface SlideTabItem {
  label: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
}

export interface SlideTabsProps {
  tabs: SlideTabItem[];
  className?: string;
}

export function SlideTabs({ tabs, className = "" }: SlideTabsProps) {
  const [position, setPosition] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  return (
    <ul
      onMouseLeave={() => {
        setPosition((pv) => ({
          ...pv,
          opacity: 0,
        }));
      }}
      className={`relative mx-auto flex w-fit items-center rounded-full border border-[rgba(28,27,24,0.1)] bg-[#f2efe9] p-1 ${className}`}
    >
      {tabs.map((tab) => (
        <TabItem
          key={tab.label}
          label={tab.label}
          href={tab.href}
          onClick={tab.onClick}
          active={tab.active}
          setPosition={setPosition}
        />
      ))}

      <motion.li
        animate={{
          left: position.left,
          width: position.width,
          opacity: position.opacity,
        }}
        transition={{
          type: "spring",
          stiffness: 420,
          damping: 30,
        }}
        className="absolute z-0 h-[calc(100%-8px)] top-1 rounded-full bg-[#ffffff] border border-[rgba(28,27,24,0.08)] shadow-[0_2px_8px_rgba(28,27,24,0.06)] pointer-events-none"
      />
    </ul>
  );
}

interface TabItemProps {
  label: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  setPosition: React.Dispatch<
    React.SetStateAction<{ left: number; width: number; opacity: number }>
  >;
}

function TabItem({ label, href, onClick, active, setPosition }: TabItemProps) {
  const ref = useRef<HTMLLIElement>(null);

  const handleMouseEnter = () => {
    if (!ref.current) return;
    const { width } = ref.current.getBoundingClientRect();
    setPosition({
      left: ref.current.offsetLeft,
      width,
      opacity: 1,
    });
  };

  const spanContent = (
    <span
      className={`relative z-10 block px-3.5 py-1.5 text-xs font-bold tracking-tight rounded-full transition-colors ${
        active
          ? "bg-[#fef3c7] text-[#1c1b18] border border-[#f59e0b]/40 shadow-sm"
          : "text-[#6e6a61] hover:text-[#1c1b18]"
      }`}
    >
      {label}
    </span>
  );

  return (
    <li
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onClick={onClick}
      className="group relative z-10 block cursor-pointer select-none"
    >
      {href ? (
        <a href={href} className="block">
          {spanContent}
        </a>
      ) : (
        spanContent
      )}
    </li>
  );
}
