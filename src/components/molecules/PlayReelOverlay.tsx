"use client";

import React, { useEffect, useRef } from "react";
import { PlayPillButton } from "@/components/atoms/PlayPillButton";

export interface PlayReelOverlayProps {
  onPlay: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

/** Exact live Lusion PLAY [pill] REEL overlay scale & magnetic tracking */
export function PlayReelOverlay({ onPlay, containerRef }: PlayReelOverlayProps) {
  const clusterRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const cluster = clusterRef.current;
    if (!container || !cluster) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      target.x = Math.max(-1, Math.min(1, nx)) * 28;
      target.y = Math.max(-1, Math.min(1, ny)) * 18;
    };

    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.1;
      current.y += (target.y - current.y) * 0.1;
      cluster.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [containerRef]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <button
        ref={clusterRef}
        type="button"
        onClick={onPlay}
        aria-label="Play showreel video"
        className="play-reel-trigger pointer-events-auto inline-flex cursor-pointer items-center justify-center gap-[clamp(18px,3.8vw,64px)] rounded-full bg-transparent px-4 py-2 text-white will-change-transform focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white"
      >
        <span className="text-[clamp(36px,7.5vw,116px)] font-normal uppercase leading-none tracking-[0.02em] text-white select-none">
          PLAY
        </span>
        <PlayPillButton />
        <span className="text-[clamp(36px,7.5vw,116px)] font-normal uppercase leading-none tracking-[0.02em] text-white select-none">
          REEL
        </span>
      </button>
    </div>
  );
}
