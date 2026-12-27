"use client";

import React from "react";

export interface PlayPillButtonProps {
  className?: string;
}

/** Exact live Lusion play pill button (9.4em x 6em, bottom-up #1A2FFB wipe) */
export function PlayPillButton({ className = "" }: PlayPillButtonProps) {
  return (
    <span
      aria-hidden="true"
      className={`play-pill-sweep inline-flex h-[clamp(52px,6vw,88px)] w-[clamp(84px,9.4vw,140px)] items-center justify-center rounded-full bg-white ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="36"
        height="36"
        fill="none"
        viewBox="0 0 36 36"
        className="relative z-10 h-[clamp(18px,2vw,30px)] w-[clamp(18px,2vw,30px)]"
      >
        <path
          fill="#000000"
          d="M7 7.29c0-1.5 1.59-2.466 2.92-1.776l20.656 10.71c1.439.747 1.439 2.805 0 3.552L9.92 30.486C8.589 31.176 7 30.21 7 28.71V7.29Z"
          className="play-pill-triangle transition-colors duration-300 ease-[cubic-bezier(0.4,0,0.1,1)]"
        />
      </svg>
    </span>
  );
}
