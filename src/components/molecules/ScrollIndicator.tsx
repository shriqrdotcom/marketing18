"use client";

import React from "react";
import { CrosshairPlus } from "@/components/atoms/CrosshairPlus";

export interface ScrollIndicatorProps {
  label?: string;
  onClick?: () => void;
  className?: string;
}

export function ScrollIndicator({
  label = "SCROLL TO EXPLORE",
  onClick,
  className = "",
}: ScrollIndicatorProps) {
  return (
    <div
      className={`flex w-full items-center justify-between gap-4 ${className}`}
    >
      <CrosshairPlus size={12} strokeWidth={1.5} color="#0D0E13" />
      <CrosshairPlus
        size={12}
        strokeWidth={1.5}
        color="#0D0E13"
        className="hidden sm:block"
      />
      <button
        type="button"
        onClick={onClick}
        className="blue-line-sweep cursor-pointer bg-transparent px-1 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#0D0E13] transition-colors duration-300 hover:text-[#1D3EFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D3EFF] sm:text-[12px]"
      >
        {label}
      </button>
      <CrosshairPlus
        size={12}
        strokeWidth={1.5}
        color="#0D0E13"
        className="hidden sm:block"
      />
      <CrosshairPlus size={12} strokeWidth={1.5} color="#0D0E13" />
    </div>
  );
}
