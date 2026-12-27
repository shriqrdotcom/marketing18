"use client";

import React, { useEffect, useRef } from "react";

export interface BlueRibbonCanvasProps {
  /** Ref updated externally by the ScrollTrigger scrub controller (0 -> 1) */
  pathRef?: React.RefObject<SVGPathElement | null>;
}

/**
 * Exact flat/matte cobalt-blue progressive draw-on ribbon traced directly from
 * live https://lusion.co/ viewport coordinates (step_18 -> step_54 -> step_63):
 *
 *   Stage (a) p=0.12: Tip enters left edge (0%, 25.5%) -> (15.6%, 35.0%)
 *   Stage (b) p=0.28: Sweeps behind "Brought" (0%, 13.8%) -> (36.8%, 46.8%)
 *   Stage (c) p=0.45: Curves behind blue card -> exits bottom U-hook (28%, 67%) -> (6%, 62.5%)
 *   Stage (d) p=0.70: Giant wide alpha loop (x: 4%..94.5%, crossing at 39%, 14%) above warping Showreel
 *   Stage (e) p=0.95+: Trailing tail exits cleanly off top edge leaving spotless settled Showreel
 */
export function BlueRibbonCanvas({ pathRef: externalRef }: BlueRibbonCanvasProps) {
  const internalRef = useRef<SVGPathElement>(null);
  const pathRef = externalRef ?? internalRef;

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;
    const len = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `0 ${len * 2}`;
    pathEl.style.strokeDashoffset = "0";
    pathEl.style.opacity = "0";
  }, [pathRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    >
      <svg
        viewBox="0 0 1000 1000"
        fill="none"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient
            id="lusion-ribbon-grad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="30%"
          >
            <stop offset="0%" stopColor="#1A2FFB" />
            <stop offset="55%" stopColor="#2640FE" />
            <stop offset="100%" stopColor="#4A6AFF" />
          </linearGradient>
        </defs>
        {/*
          Single continuous calligraphic alpha-loop spline traced from live lusion.co
          viewport % coords (multiplied by 10 into 1000x1000 viewBox):
          - Entry left edge: (-30, 175) -> arcs down-right behind "Brought" (250, 260) -> (375, 420)
          - Drops behind right side of blue preview card -> exits bottom into U-hook
            (370, 560) -> (265, 680) -> (85, 650) -> sweeps UP-LEFT (45, 390) -> (145, 195)
          - Crosses over itself at (385, 145)
          - HUGE wide arch across the top-right: (635, 160) -> (815, 255) -> (910, 355) -> (975, 375)
        */}
        <path
          ref={pathRef}
          data-ribbon-path=""
          d="M -35 165
             C 95 190, 245 245, 345 375
             C 420 472, 415 620, 300 688
             C 190 752, 42 668, 42 465
             C 42 285, 155 155, 355 148
             C 555 140, 745 215, 865 318
             C 925 368, 965 385, 1020 385"
          stroke="url(#lusion-ribbon-grad)"
          strokeWidth="36"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: 0 }}
        />
      </svg>
    </div>
  );
}
