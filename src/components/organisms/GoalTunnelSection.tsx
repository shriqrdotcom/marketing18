"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOME_COPY } from "@/data/homeContent";
import { GoalTunnelCanvas } from "@/components/organisms/GoalTunnelCanvas";
import type { GoalTunnelSectionProps } from "@/types/home";

gsap.registerPlugin(ScrollTrigger);

export function GoalTunnelSection({
  onScrollComplete,
}: GoalTunnelSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ribbonPathRef = useRef<SVGPathElement>(null);
  const tunnelStageRef = useRef<HTMLDivElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const tabletFrameRef = useRef<HTMLDivElement>(null);
  const webglLayerRef = useRef<HTMLDivElement>(null);
  const tunnelCopyRef = useRef<HTMLDivElement>(null);

  const tunnelProgressRef = useRef<number>(0);
  const completedFiredRef = useRef<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    queueMicrotask(() => setReducedMotion(prefersReduced));

    const section = sectionRef.current;
    const ribbonPath = ribbonPathRef.current;
    const tunnelStage = tunnelStageRef.current;
    const stickyStage = stickyStageRef.current;
    const tabletFrame = tabletFrameRef.current;
    const webglLayer = webglLayerRef.current;
    const tunnelCopy = tunnelCopyRef.current;

    if (!section) return;

    if (prefersReduced) {
      tunnelProgressRef.current = 0.12;
      if (ribbonPath) {
        ribbonPath.style.strokeDasharray = "none";
        ribbonPath.style.strokeDashoffset = "0";
        ribbonPath.style.opacity = "1";
      }
      if (stickyStage) stickyStage.style.backgroundColor = "#000000";
      if (tabletFrame) {
        tabletFrame.style.transform = "none";
        tabletFrame.style.opacity = "0";
      }
      if (webglLayer) webglLayer.style.opacity = "1";
      if (tunnelCopy) tunnelCopy.style.opacity = "1";
      return;
    }

    const ctx = gsap.context(() => {
      // Part A: Sweeping cyan-to-cobalt SVG ribbon progressive draw-on
      if (ribbonPath) {
        const len = ribbonPath.getTotalLength();
        ribbonPath.style.strokeDasharray = `${len}`;
        ribbonPath.style.strokeDashoffset = `${len}`;
        ribbonPath.style.opacity = "1";

        gsap.to(ribbonPath, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            end: "center 35%",
            scrub: 0.4,
          },
        });
      }

      // Part B: Tilted Tablet -> Pinned 100svh 4-Stage 3D Tunnel
      if (tunnelStage && stickyStage && tabletFrame && webglLayer && tunnelCopy) {
        gsap.set(tabletFrame, {
          scale: 0.68,
          rotateX: 14,
          rotateY: -7,
          rotateZ: -3.5,
          borderRadius: "20px",
          opacity: 1,
        });
        gsap.set(webglLayer, { opacity: 0 });
        gsap.set(tunnelCopy, { opacity: 0, y: 24 });
        gsap.set(stickyStage, { backgroundColor: "#F0F1FA" });

        ScrollTrigger.create({
          trigger: tunnelStage,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
          onUpdate: (self) => {
            const p = self.progress;

            // Phase 0 (0.00 -> 0.18): Straighten tilted tablet & darken backdrop #F0F1FA -> #000000
            const expandP = gsap.utils.clamp(0, 1, p / 0.18);
            const easedExpand = gsap.parseEase("power2.inOut")(expandP);

            gsap.set(tabletFrame, {
              scale: gsap.utils.interpolate(0.68, 1, easedExpand),
              rotateX: gsap.utils.interpolate(14, 0, easedExpand),
              rotateY: gsap.utils.interpolate(-7, 0, easedExpand),
              rotateZ: gsap.utils.interpolate(-3.5, 0, easedExpand),
              borderRadius: `${gsap.utils.interpolate(20, 0, easedExpand)}px`,
              opacity: p < 0.22 ? 1 : gsap.utils.clamp(0, 1, 1 - (p - 0.22) / 0.08),
            });

            // Smooth background crossfade into pure #000000
            const darkBlend = gsap.utils.clamp(0, 1, p / 0.16);
            stickyStage.style.backgroundColor = gsap.utils.interpolate(
              "#F0F1FA",
              "#000000",
              darkBlend
            );

            // WebGL Tunnel fades in as tablet fills viewport
            const webglOpacity = gsap.utils.clamp(0, 1, (p - 0.1) / 0.1);
            gsap.set(webglLayer, { opacity: webglOpacity });

            // Map remaining scroll [0.16..1.00] -> GoalTunnelCanvas [0..1]
            const tunnelP = gsap.utils.clamp(0, 1, (p - 0.16) / 0.84);
            tunnelProgressRef.current = tunnelP;

            // Display headline visible during Stage 1 Space Portal (0.00-0.28 of tunnelP)
            const copyIn = gsap.utils.clamp(0, 1, (p - 0.14) / 0.1);
            const copyOut = gsap.utils.clamp(
              0,
              1,
              1 - (tunnelP - 0.22) / 0.12
            );
            const copyOpacity = Math.min(copyIn, copyOut);
            gsap.set(tunnelCopy, {
              opacity: copyOpacity,
              y: gsap.utils.interpolate(24, 0, copyIn) - tunnelP * 40,
            });

            if (tunnelP >= 0.95 && !completedFiredRef.current) {
              completedFiredRef.current = true;
              onScrollComplete?.();
            }
          },
        });
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [onScrollComplete]);

  return (
    <section
      ref={sectionRef}
      id="home-goal"
      aria-label="Our Goal and Immersive 3D Tunnel"
      className="relative z-10 w-full bg-[#F0F1FA] text-black"
    >
      {/* Part A: Light #F0F1FA Editorial Intro with Sweeping Cyan-to-Cobalt Ribbon */}
      <div className="relative overflow-hidden px-[var(--base-padding-x)] pb-[clamp(56px,7vw,112px)] pt-[clamp(72px,9vw,140px)]">
        {/* Sweeping Cyan-to-Cobalt SVG Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient
                id="goal-cyan-cobalt-ribbon"
                x1="0%"
                y1="15%"
                x2="100%"
                y2="85%"
              >
                <stop offset="0%" stopColor="#36C2FF" />
                <stop offset="52%" stopColor="#2680FF" />
                <stop offset="100%" stopColor="#1A2FFB" />
              </linearGradient>
            </defs>
            <path
              ref={ribbonPathRef}
              d="M -80 180
                 C 160 80, 390 290, 520 420
                 C 640 540, 790 660, 1020 560
                 C 1220 472, 1280 260, 1520 310"
              stroke="url(#goal-cyan-cobalt-ribbon)"
              strokeWidth="44"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-12 gap-x-[var(--grid-gap)]">
          {/* Right-column 2 verbatim paragraphs */}
          <div className="col-span-12 flex flex-col gap-6 md:col-span-4 md:col-start-8">
            <p className="m-0 text-[clamp(16px,1.5vw,21.6px)] font-normal leading-[1.4] text-black">
              {HOME_COPY.goal.paragraph1}
            </p>
            <p className="m-0 text-[clamp(16px,1.5vw,21.6px)] font-normal leading-[1.4] text-black">
              {HOME_COPY.goal.paragraph2}
            </p>
          </div>

          {/* Spanning display headline */}
          <div className="col-span-12 mt-[clamp(56px,7.5vw,120px)]">
            <h2
              id="home-goal-title"
              className="m-0 max-w-[14ch] text-[clamp(42px,8vw,115.2px)] font-normal leading-[1.0] tracking-[-0.015em] text-black"
            >
              {HOME_COPY.goal.title}
            </h2>
          </div>
        </div>
      </div>

      {/* Part B: Tilted Tablet -> Pinned 100svh 3D Astronaut Tunnel Stage */}
      <div
        ref={tunnelStageRef}
        id="goal-tunnel-stage"
        className="relative w-full"
        style={{ height: reducedMotion ? "100svh" : "340svh" }}
      >
        <div
          ref={stickyStageRef}
          className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-[#F0F1FA]"
          style={{ perspective: "1400px" }}
        >
          {/* Full-bleed WebGL Tunnel Canvas */}
          <div
            ref={webglLayerRef}
            className="absolute inset-0 z-10 h-full w-full"
          >
            <GoalTunnelCanvas progressRef={tunnelProgressRef} />
          </div>

          {/* Tilted Tablet Frame featuring earth_landscape.jpg */}
          <div
            ref={tabletFrameRef}
            className="relative z-20 h-full w-full overflow-hidden rounded-[20px] bg-black shadow-[0_32px_96px_rgba(0,0,0,0.38)] will-change-transform"
          >
            <Image
              src="/images/tunnel/earth_landscape.jpg"
              alt="Earth horizon seen from orbit"
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(54,194,255,0.18)_0%,rgba(0,0,0,0.45)_75%)]"
            />
          </div>

          {/* Oversized 3-line display copy during Space Portal phase (0.00-0.28) */}
          <div
            ref={tunnelCopyRef}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--base-padding-x)]"
          >
            <p className="m-0 flex w-full max-w-[1320px] flex-col gap-2 text-center text-[clamp(32px,6vw,86.4px)] font-normal uppercase leading-[1.15] tracking-[-0.02em] text-white">
              <span className="block md:text-left">
                {HOME_COPY.goal.tunnelLines[0]}
              </span>
              <span className="block md:text-center">
                {HOME_COPY.goal.tunnelLines[1]}
              </span>
              <span className="block md:text-right">
                {HOME_COPY.goal.tunnelLines[2]}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
