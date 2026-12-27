"use client";

import React from "react";

export interface PillButtonProps {
  label: string;
  hoverLabel?: string;
  variant: "dark" | "light";
  isOpen?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  className?: string;
}

export function PillButton({
  label,
  hoverLabel,
  variant,
  isOpen = false,
  onClick,
  ariaLabel,
  ariaExpanded,
  className = "",
}: PillButtonProps) {
  const isDark = variant === "dark";

  return (
    <button
      type="button"
      data-open={isOpen ? "true" : "false"}
      aria-label={ariaLabel ?? label}
      aria-expanded={ariaExpanded}
      onClick={onClick}
      className={`group pointer-events-auto relative h-[44.8px] cursor-pointer items-center justify-center overflow-hidden rounded-[87.5px] pl-[22.75px] pr-[15.75px] text-[14px] font-medium uppercase leading-none transition-colors duration-400 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB] ${
        isDark
          ? "bg-[#2B2E3A] text-white hover:bg-[#0016EC]"
          : "bg-[#E4E6EF] text-black hover:bg-white"
      } ${className || "inline-flex"}`}
    >
      {isDark ? (
        <span className="relative flex items-center justify-center gap-[8.75px] whitespace-nowrap">
          {/* Arrow sliding in from left on hover (exact live Lusion arrow SVG) */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="absolute -left-[6px] h-[14px] w-[14px] -translate-x-[30px] transition-transform duration-350 ease-[cubic-bezier(0.35,0,0,1)] group-hover:translate-x-0"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M2.343 8h11.314m0 0-4.984 4.984M13.657 8 8.673 3.016"
            />
          </svg>

          <span className="transition-transform duration-350 ease-[cubic-bezier(0.35,0,0,1)] group-hover:translate-x-[16px]">
            {label}
          </span>

          <span
            aria-hidden="true"
            className="inline-flex h-[16px] w-[16px] scale-90 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.35,0,0,1)] group-hover:scale-0"
          >
            <span className="h-[4.4px] w-[4.4px] rounded-full bg-white" />
          </span>
        </span>
      ) : (
        <span className="relative flex items-center justify-center gap-[8.75px] whitespace-nowrap">
          <span className="rolling-text">
            <span className="rolling-text__track">
              <span className="rolling-text__line">{label}</span>
              <span className="rolling-text__line">{hoverLabel ?? label}</span>
            </span>
          </span>

          <span
            aria-hidden="true"
            className={`relative inline-flex h-[16px] w-[16px] items-center justify-center gap-[4px] transition-transform duration-350 ease-[cubic-bezier(0.35,0,0,1)] ${
              isOpen
                ? "-translate-y-[1px] rotate-[270deg]"
                : "rotate-180 group-hover:-translate-y-[1px] group-hover:rotate-[270deg]"
            }`}
          >
            <span className="h-[4.4px] w-[4.4px] rounded-full bg-current" />
            <span className="h-[4.4px] w-[4.4px] rounded-full bg-current" />
          </span>
        </span>
      )}
    </button>
  );
}
