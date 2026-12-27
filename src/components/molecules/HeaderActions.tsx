"use client";

import React from "react";
import { AudioToggleButton } from "@/components/atoms/AudioToggleButton";
import { PillButton } from "@/components/atoms/PillButton";
import { HOME_COPY } from "@/data/homeContent";

export interface HeaderActionsProps {
  audioActive: boolean;
  menuOpen: boolean;
  onAudioToggle: () => void;
  onTalkClick: () => void;
  onMenuToggle: () => void;
  className?: string;
}

export function HeaderActions({
  audioActive,
  menuOpen,
  onAudioToggle,
  onTalkClick,
  onMenuToggle,
  className = "",
}: HeaderActionsProps) {
  return (
    <div
      className={`pointer-events-auto flex items-center gap-[10px] sm:gap-[12px] ${className}`.trim()}
    >
      <AudioToggleButton active={audioActive} onToggle={onAudioToggle} />
      <PillButton
        label={HOME_COPY.header.letsTalk}
        hoverLabel={HOME_COPY.header.letsTalk}
        variant="dark"
        onClick={onTalkClick}
        ariaLabel="Let's talk — open project inquiry"
        className="hidden sm:inline-flex"
      />
      <PillButton
        label={menuOpen ? HOME_COPY.header.close : HOME_COPY.header.menu}
        hoverLabel={menuOpen ? HOME_COPY.header.close : HOME_COPY.header.menu}
        variant="light"
        isOpen={menuOpen}
        ariaExpanded={menuOpen}
        onClick={onMenuToggle}
        ariaLabel={menuOpen ? "Close navigation menu" : "Open navigation menu"}
      />
    </div>
  );
}
