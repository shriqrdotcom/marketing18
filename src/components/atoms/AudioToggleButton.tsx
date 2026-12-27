"use client";

import React from "react";

export interface AudioToggleButtonProps {
  active: boolean;
  onToggle: () => void;
  className?: string;
}

const BAR_DELAYS = [0, 140, 260, 100, 220];

export function AudioToggleButton({
  active,
  onToggle,
  className = "",
}: AudioToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={active ? "Mute ambient audio" : "Enable ambient audio"}
      aria-pressed={active}
      className={`pointer-events-auto relative inline-flex h-[44.8px] w-[44.8px] cursor-pointer items-center justify-center rounded-full bg-[#E4E6EF] text-black transition-colors duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB] ${className}`}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="inline-flex h-[12px] items-center gap-[2px]"
        >
          {BAR_DELAYS.map((delay, idx) => (
            <span
              key={idx}
              className="audio-bar block h-full w-[1.5px] rounded-full bg-black"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="block h-[1.75px] w-[14px] rounded-full bg-black"
        />
      )}
    </button>
  );
}
