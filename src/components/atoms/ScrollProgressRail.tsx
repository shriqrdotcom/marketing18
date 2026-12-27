"use client";

import React from "react";
import type { ScrollProgressRailProps } from "@/types/home";

export type { ScrollProgressRailProps };

const TRACK_HEIGHT = 180;
const THUMB_HEIGHT = 36;
const TRAVEL_HEIGHT = TRACK_HEIGHT - THUMB_HEIGHT;

export function ScrollProgressRail({
  progress,
  darkZone = false,
  className = "",
}: ScrollProgressRailProps) {
  const clamped = Number.isFinite(progress)
    ? Math.max(0, Math.min(1, progress))
    : 0;
  const offsetY = clamped * TRAVEL_HEIGHT;

  return (
    <div
      id="scroll-indicator"
      aria-hidden="true"
      className={`pointer-events-none fixed right-[max(12px,1.25vw)] top-1/2 z-40 hidden -translate-y-1/2 sm:flex ${className}`.trim()}
    >
      <div
        className="relative h-[180px] w-[6px] overflow-hidden rounded-full transition-colors duration-300"
        style={{
          backgroundColor: darkZone
            ? "rgba(255, 255, 255, 0.18)"
            : "rgba(128, 128, 128, 0.18)",
        }}
      >
        <div
          className="h-[36px] w-full rounded-full transition-colors duration-300 will-change-transform"
          style={{
            backgroundColor: darkZone ? "#FFFFFF" : "#14151B",
            transform: `translate3d(0, ${offsetY.toFixed(2)}px, 0)`,
          }}
        />
      </div>
    </div>
  );
}
