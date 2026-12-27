"use client";

import React from "react";
import { HOME_COPY } from "@/data/homeContent";
import { CrosshairGridRow } from "@/components/molecules/CrosshairGridRow";
import type { ScrollNavFooterProps } from "@/types/home";

export function ScrollNavFooter({
  progress = 0,
  onNavigateAbout,
}: ScrollNavFooterProps) {
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <section
      id="scroll-nav-section"
      aria-label="Next page navigation"
      className="relative z-10 w-full bg-[#121416] px-[var(--base-padding-x)] pb-[42px] pt-[50px] text-white"
    >
      <button
        type="button"
        onClick={onNavigateAbout}
        className="group flex w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C1FF00]"
      >
        <span className="text-[14.4px] font-medium uppercase leading-[1.3] tracking-[0.04em] text-white/75">
          <span className="block">{HOME_COPY.scrollNav.kickerLines[0]}</span>
          <span className="block">{HOME_COPY.scrollNav.kickerLines[1]}</span>
        </span>

        <span className="mt-[clamp(18px,2.5vw,32px)] flex w-full flex-wrap items-center justify-between gap-6">
          <span className="text-[clamp(32px,3.5vw,50.4px)] font-normal uppercase leading-[1.05] tracking-[-0.015em] text-white transition-colors duration-300 group-hover:text-[#C1FF00]">
            {HOME_COPY.scrollNav.title}
          </span>

          <span className="flex items-center gap-4">
            <span className="text-[14.4px] font-medium uppercase tracking-[0.05em] text-white/85">
              {HOME_COPY.scrollNav.nextPageLabel}
            </span>

            <span
              aria-hidden="true"
              className="relative block h-[4px] w-[146px] overflow-hidden rounded-full bg-[#34393F]"
            >
              <span
                className="block h-full rounded-full bg-[#C1FF00] transition-[width] duration-150 ease-out"
                style={{ width: `${Math.round(clampedProgress * 100)}%` }}
              />
            </span>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="h-[18px] w-[18px] text-white transition-transform duration-300 ease-[cubic-bezier(0.35,0,0,1)] group-hover:translate-x-1.5"
            >
              <path
                d="M3.5 10h13m0 0-5.25-5.25M16.5 10l-5.25 5.25"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
      </button>

      <CrosshairGridRow
        count={5}
        color="#FFFFFF"
        size={14}
        strokeWidth={1.75}
        className="mt-[clamp(28px,4vw,44px)]"
      />
    </section>
  );
}
