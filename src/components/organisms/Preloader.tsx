"use client";

import React, { useEffect, useRef, useState } from "react";

export interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [folded, setFolded] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const exitStartedRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    exitStartedRef.current = false;
    completedRef.current = false;

    const foldTimer = { id: 0 };
    const doneTimer = { id: 0 };

    const notifyComplete = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onCompleteRef.current();
    };

    const startExitSequence = () => {
      if (exitStartedRef.current) return;
      exitStartedRef.current = true;
      setProgress(100);
      setFolded(true);

      // Hold the angled L mark briefly, then split the diagonal curtain
      foldTimer.id = window.setTimeout(() => {
        setExiting(true);
        notifyComplete();
        doneTimer.id = window.setTimeout(() => {
          setDone(true);
        }, 440);
      }, 160);
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const reducedTimer = window.setTimeout(() => {
        setProgress(100);
        setFolded(true);
        notifyComplete();
        setDone(true);
      }, 0);
      return () => {
        window.clearTimeout(reducedTimer);
        window.clearTimeout(foldTimer.id);
        window.clearTimeout(doneTimer.id);
      };
    }

    const durationMs = 680;
    const startTime = performance.now();
    let rafId = 0;

    // Failsafe if rAF is throttled so fold + split always finishes <= 1400ms
    const rafFailsafeTimer = window.setTimeout(() => {
      window.cancelAnimationFrame(rafId);
      startExitSequence();
    }, 760);

    // Hard ceiling guarantee <= 1400ms
    const hardCeilingTimer = window.setTimeout(() => {
      window.cancelAnimationFrame(rafId);
      notifyComplete();
      setDone(true);
    }, 1360);

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const raw = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(Math.round(eased * 100));

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.clearTimeout(rafFailsafeTimer);
        startExitSequence();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(rafFailsafeTimer);
      window.clearTimeout(hardCeilingTimer);
      window.clearTimeout(foldTimer.id);
      window.clearTimeout(doneTimer.id);
    };
  }, []);

  if (done) return null;

  const formatted = String(progress).padStart(3, "0");

  return (
    <div
      id="preloader"
      role="status"
      aria-live="polite"
      aria-label={`Loading ${progress} percent`}
      className="fixed inset-0 z-[200] overflow-hidden text-white"
      style={{
        pointerEvents: exiting ? "none" : "auto",
      }}
    >
      {/* Diagonal split-curtain halves (clipped triangles parting opposite ways) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black will-change-transform"
        style={{
          clipPath: "polygon(-1% -1%, 101% -1%, 101% 101%)",
          transform: exiting
            ? "translate3d(104%, -104%, 0)"
            : "translate3d(0, 0, 0)",
          transition: "transform 430ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black will-change-transform"
        style={{
          clipPath: "polygon(-1% -1%, 101% 101%, -1% 101%)",
          transform: exiting
            ? "translate3d(-104%, 104%, 0)"
            : "translate3d(0, 0, 0)",
          transition: "transform 430ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      />

      {/* Centered horizontal bar folding into Lusion's angled two-segment L mark */}
      <div
        className="relative z-10 flex h-full w-full items-center justify-center transition-opacity duration-200"
        style={{ opacity: exiting ? 0 : 1 }}
      >
        <div
          className="relative flex h-[72px] w-[112px] items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: folded
              ? "rotate(-16deg) translate3d(6px, 6px, 0)"
              : "rotate(0deg) translate3d(0, 0, 0)",
          }}
        >
          {/* Progress track / horizontal base of L */}
          <div
            className="relative h-[4px] overflow-hidden transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: folded ? "64px" : "96px",
              backgroundColor: folded ? "transparent" : "#333333",
            }}
          >
            <div
              className="h-full w-full bg-white"
              style={{
                transformOrigin: "left center",
                transform: `scaleX(${progress / 100})`,
              }}
            />
          </div>

          {/* Second vertical segment rising at 100% to form angled L */}
          <span
            aria-hidden="true"
            className="absolute bottom-[34px] left-[24px] h-[44px] w-[4px] bg-white transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              opacity: folded ? 1 : 0,
              transform: folded
                ? "scaleY(1) translate3d(0, 0, 0)"
                : "scaleY(0) translate3d(0, 0, 0)",
              transformOrigin: "bottom center",
            }}
          />
        </div>
      </div>

      {/* Bottom-left oversized tabular counter 000 -> 100 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-10 flex overflow-hidden font-normal leading-[0.75] text-white tabular-nums transition-opacity duration-200"
        style={{
          fontSize: "clamp(72px, 8vw, 200px)",
          opacity: exiting ? 0 : 1,
        }}
      >
        {formatted.split("").map((digit, idx) => (
          <span
            key={idx}
            className="inline-block w-[0.68em] text-center"
            style={{ transform: "translateY(-0.05em)" }}
          >
            {digit}
          </span>
        ))}
      </div>
    </div>
  );
}
