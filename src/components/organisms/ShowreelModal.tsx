"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

export interface ShowreelModalProps {
  open: boolean;
  onClose: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ShowreelModal({ open, onClose }: ShowreelModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          setPlaying(false);
        });
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, togglePlay]);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const next = Number(e.target.value);
    video.currentTime = next;
    setCurrentTime(next);
  };

  if (!open) return null;

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Showreel video player"
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#0A0B14]/94 p-4 backdrop-blur-xl sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[1200px] flex-col gap-4"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <span className="h-[6px] w-[6px] rounded-full bg-[#1D3EFF]" />
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em]">
              LUSION — SHOWREEL
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close showreel player"
            className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-full bg-white/10 px-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:bg-[#1D3EFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            CLOSE
            <span aria-hidden="true" className="text-[14px] leading-none">
              ×
            </span>
          </button>
        </div>

        {/* Video frame */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[16px] bg-black shadow-[0_32px_96px_rgba(0,0,0,0.65)]">
          <video
            ref={videoRef}
            src="/videos/showreel.mp4"
            loop
            playsInline
            muted={muted}
            onClick={togglePlay}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onLoadedMetadata={(e) =>
              setDuration(e.currentTarget.duration || 0)
            }
            onTimeUpdate={(e) =>
              setCurrentTime(e.currentTarget.currentTime || 0)
            }
            className="h-full w-full cursor-pointer object-cover"
          />
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-4 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-white backdrop-blur-md">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause video" : "Play video"}
            className="inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#0D0E13] transition-colors hover:bg-[#1D3EFF] hover:text-white"
          >
            {playing ? (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                <rect x="0" y="0" width="3" height="12" rx="1" />
                <rect x="7" y="0" width="3" height="12" rx="1" />
              </svg>
            ) : (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                <path d="M1 0.5L9.5 6L1 11.5V0.5Z" />
              </svg>
            )}
          </button>

          <span className="w-[46px] shrink-0 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] tabular-nums text-white/80">
            {formatTime(currentTime)}
          </span>

          <div className="relative flex flex-1 items-center">
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-[#1D3EFF]"
                style={{ width: `${pct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.05}
              value={currentTime}
              onChange={handleScrub}
              aria-label="Seek timeline"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          <span className="w-[46px] shrink-0 text-right font-[family-name:var(--font-ibm-plex-mono)] text-[11px] tabular-nums text-white/60">
            {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="inline-flex h-[32px] shrink-0 cursor-pointer items-center rounded-full border border-white/15 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-white/90 transition-colors hover:border-[#1D3EFF] hover:bg-[#1D3EFF]"
          >
            {muted ? "MUTED" : "SOUND"}
          </button>
        </div>
      </div>
    </div>
  );
}
