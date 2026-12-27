"use client";

import React from "react";
import { BrandWordmark } from "@/components/atoms/BrandWordmark";
import { ScrollProgressRail } from "@/components/atoms/ScrollProgressRail";
import { HeaderActions } from "@/components/molecules/HeaderActions";

export interface SiteHeaderProps {
  audioActive: boolean;
  menuOpen: boolean;
  revealed: boolean;
  scrollProgress?: number;
  darkZone?: boolean;
  onBrandClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onAudioToggle: () => void;
  onTalkClick: () => void;
  onMenuToggle: () => void;
}

export function SiteHeader({
  audioActive,
  menuOpen,
  revealed,
  scrollProgress = 0,
  darkZone = false,
  onBrandClick,
  onAudioToggle,
  onTalkClick,
  onMenuToggle,
}: SiteHeaderProps) {
  return (
    <>
      {/*
        Un-isolated fixed wordmark: mix-blend-mode: exclusion lives directly on the
        fixed anchor with zero persistent transform/will-change/filter on any ancestor
        after reveal, so #FFFFFF inverts cleanly over light (#F0F1FA, #FFFFFF) and
        dark (#000000, #121416) sections alike.
      */}
      <BrandWordmark
        label="LUSION"
        href="#top"
        exclusion
        onClick={onBrandClick}
        className={`fixed left-[var(--base-padding-x)] top-[var(--base-padding-y)] z-50 h-[44.8px] transition-opacity duration-500 ease-out ${
          revealed ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <header
        id="header"
        className="pointer-events-none fixed right-0 top-0 z-50 flex items-start justify-end bg-transparent pr-[var(--base-padding-x)] pt-[var(--base-padding-y)]"
        style={
          revealed
            ? {
                opacity: 1,
                transition:
                  "transform 760ms cubic-bezier(0.16, 1, 0.3, 1) 120ms, opacity 520ms ease 120ms",
              }
            : {
                transform: "translate3d(0, 24px, 0)",
                opacity: 0,
              }
        }
      >
        <HeaderActions
          audioActive={audioActive}
          menuOpen={menuOpen}
          onAudioToggle={onAudioToggle}
          onTalkClick={onTalkClick}
          onMenuToggle={onMenuToggle}
        />
      </header>

      <ScrollProgressRail progress={scrollProgress} darkZone={darkZone} />
    </>
  );
}
