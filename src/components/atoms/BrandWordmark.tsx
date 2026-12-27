"use client";

import React from "react";
import type { BrandWordmarkProps } from "@/types/home";

export type { BrandWordmarkProps };

export function BrandWordmark({
  label = "CNOIT",
  href = "#top",
  exclusion = false,
  className = "",
  onClick,
}: BrandWordmarkProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-label={`${label} home`}
      style={exclusion ? { mixBlendMode: "exclusion" } : undefined}
      className={`pointer-events-auto inline-flex items-center text-[20px] font-bold uppercase leading-none tracking-[0.06em] sm:text-[24px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A2FFB] ${
        exclusion
          ? "text-white"
          : "text-black transition-opacity duration-300 hover:opacity-70"
      } ${className}`.trim()}
    >
      {label}
    </a>
  );
}
