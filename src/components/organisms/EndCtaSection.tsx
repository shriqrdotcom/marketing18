"use client";

import React, { useEffect, useRef } from "react";
import { HOME_COPY } from "@/data/homeContent";
import { CrosshairGridRow } from "@/components/molecules/CrosshairGridRow";
import type { EndCtaSectionProps } from "@/types/home";

interface StickerPlacement {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  xFrac: number;
  yFrac: number;
  size: number;
  baseRot: number;
  parallax: number;
  phase: number;
}

const STICKER_SPRITES: ReadonlyArray<StickerPlacement> = [
  // Top-left pizza slice
  { sx: 244, sy: 4, sw: 276, sh: 288, xFrac: 0.12, yFrac: 0.16, size: 96, baseRot: -0.24, parallax: 26, phase: 0.2 },
  // Top-center-left 3D glasses
  { sx: 244, sy: 296, sw: 356, sh: 144, xFrac: 0.34, yFrac: 0.13, size: 108, baseRot: 0.14, parallax: 18, phase: 1.4 },
  // Top-right blue pixel smiley
  { sx: 1132, sy: 4, sw: 196, sh: 196, xFrac: 0.87, yFrac: 0.18, size: 90, baseRot: 0.18, parallax: 28, phase: 2.1 },
  // Mid-left tongue lips
  { sx: 4, sy: 480, sw: 296, sh: 288, xFrac: 0.09, yFrac: 0.56, size: 98, baseRot: -0.16, parallax: 22, phase: 3.1 },
  // Mid-right yellow lightning bolt
  { sx: 1296, sy: 392, sw: 156, sh: 196, xFrac: 0.91, yFrac: 0.52, size: 84, baseRot: 0.22, parallax: 32, phase: 0.9 },
  // Bottom-left pink spotted mushroom
  { sx: 308, sy: 684, sw: 208, sh: 336, xFrac: 0.16, yFrac: 0.82, size: 92, baseRot: -0.12, parallax: 20, phase: 4.0 },
  // Bottom-right L-ball
  { sx: 1272, sy: 832, sw: 192, sh: 188, xFrac: 0.84, yFrac: 0.81, size: 88, baseRot: -0.2, parallax: 24, phase: 2.7 },
  // Upper-right melting lime smiley
  { sx: 744, sy: 4, sw: 196, sh: 256, xFrac: 0.68, yFrac: 0.14, size: 84, baseRot: -0.1, parallax: 22, phase: 1.8 },
];

interface DiamondProps {
  className?: string;
  accent?: string;
}

function PrismaticDiamond({
  className = "",
  accent = "#36C2FF",
}: DiamondProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`.trim()}
    >
      <defs>
        <linearGradient
          id={`diamond-grad-${accent.replace("#", "")}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="48%" stopColor={accent} stopOpacity="0.72" />
          <stop offset="100%" stopColor="#1A2FFB" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <polygon
        points="60,8 106,46 60,112 14,46"
        fill={`url(#diamond-grad-${accent.replace("#", "")})`}
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <polyline
        points="14,46 60,54 106,46"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <line
        x1="60"
        y1="8"
        x2="60"
        y2="112"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <polyline
        points="38,28 60,54 82,28"
        stroke="#FFFFFF"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
    </svg>
  );
}

export function EndCtaSection({
  onOpenContactModal,
  onContinueScroll,
}: EndCtaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const diamondLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let disposed = false;
    let rafId = 0;
    let spriteImage: HTMLImageElement | null = null;
    let imageReady = false;

    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };

    const img = new window.Image();
    img.src = "/images/tunnel/stickers.png";
    img.onload = () => {
      if (!disposed) {
        spriteImage = img;
        imageReady = true;
        drawFrame(performance.now());
      }
    };

    const syncSize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let dims = syncSize();

    const onResize = () => {
      dims = syncSize();
      if (prefersReduced && imageReady) {
        drawFrame(performance.now());
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      const r = section.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    };

    const startMs = performance.now();

    function drawFrame(now: number) {
      if (!ctx) return;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      if (!imageReady || !spriteImage) return;

      const t = prefersReduced ? 0 : (now - startMs) * 0.001;
      const rect = section!.getBoundingClientRect();
      const scrollParallax = prefersReduced
        ? 0
        : Math.max(-1, Math.min(1, rect.top / Math.max(1, window.innerHeight)));

      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.08;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.08;

      if (diamondLayerRef.current && !prefersReduced) {
        diamondLayerRef.current.style.transform = `translate3d(${
          smoothPointer.x * -14
        }px, ${smoothPointer.y * -10 + scrollParallax * 22}px, 0)`;
      }

      const scaleFactor = w < 768 ? 0.62 : 1;

      for (const s of STICKER_SPRITES) {
        // Keep edges clean on smaller viewports
        if (w < 640 && (s.xFrac === 0.34 || s.xFrac === 0.68)) continue;

        const aspect = s.sw / s.sh;
        const drawH = s.size * scaleFactor;
        const drawW = drawH * aspect;
        const cx =
          s.xFrac * w +
          smoothPointer.x * s.parallax +
          Math.sin(t * 0.8 + s.phase) * 7;
        const cy =
          s.yFrac * h +
          smoothPointer.y * s.parallax * 0.8 +
          scrollParallax * s.parallax * 1.3 +
          Math.cos(t * 0.7 + s.phase) * 8;
        const rot = s.baseRot + Math.sin(t * 0.6 + s.phase) * 0.07;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.94;
        ctx.drawImage(
          spriteImage,
          s.sx,
          s.sy,
          s.sw,
          s.sh,
          -drawW / 2,
          -drawH / 2,
          drawW,
          drawH
        );
        ctx.restore();
      }
    }

    const loop = (now: number) => {
      if (disposed) return;
      drawFrame(now);
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener("resize", onResize);
    if (!prefersReduced) {
      section.addEventListener("mousemove", onPointerMove);
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      section.removeEventListener("mousemove", onPointerMove);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="end-section"
      aria-label="Let's work together"
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#000000] px-[var(--base-padding-x)] py-[clamp(44px,6vh,76px)] text-white"
    >
      {/* Floating Pop-Art Stickers (2D Canvas cropped from /images/tunnel/stickers.png) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* Faceted SVG Prismatic Diamonds */}
      <div
        ref={diamondLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden will-change-transform"
      >
        <PrismaticDiamond
          accent="#36C2FF"
          className="absolute left-[22%] top-[24%] h-[54px] w-[54px] rotate-12 opacity-80 sm:h-[78px] sm:w-[78px]"
        />
        <PrismaticDiamond
          accent="#FF2A9D"
          className="absolute right-[19%] top-[30%] h-[48px] w-[48px] -rotate-12 opacity-75 sm:h-[68px] sm:w-[68px]"
        />
        <PrismaticDiamond
          accent="#1A2FFB"
          className="absolute bottom-[24%] left-[25%] h-[44px] w-[44px] rotate-[24deg] opacity-75 sm:h-[64px] sm:w-[64px]"
        />
        <PrismaticDiamond
          accent="#36C2FF"
          className="absolute bottom-[22%] right-[24%] h-[58px] w-[58px] -rotate-[18deg] opacity-85 sm:h-[82px] sm:w-[82px]"
        />
      </div>

      {/* Top breathing spacer */}
      <div aria-hidden="true" className="h-[24px]" />

      {/* Centered Lockup flanked by 5 '+' crosshairs */}
      <div className="relative z-10 mx-auto flex w-full flex-col items-center text-center">
        <div id="end-section-content-crosses" className="w-full">
          <CrosshairGridRow
            count={5}
            color="#FFFFFF"
            size={14}
            strokeWidth={1.75}
            className="mb-[clamp(28px,4.2vh,52px)]"
          />
        </div>

        <p className="m-0 text-[14.4px] font-medium uppercase tracking-[0.06em] text-white/85">
          {HOME_COPY.endCta.subtitle}
        </p>

        <button
          type="button"
          onClick={onOpenContactModal}
          className="group mt-[clamp(16px,2.4vh,28px)] cursor-pointer bg-transparent p-0 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#36C2FF]"
        >
          <span className="lusion-end-underline block text-[clamp(52px,10vw,144px)] font-normal leading-[1.0] tracking-[-0.025em]">
            <span className="block">{HOME_COPY.endCta.titleLines[0]}</span>
            <span className="block">{HOME_COPY.endCta.titleLines[1]}</span>
          </span>
        </button>
      </div>

      {/* Bottom Centered White Pill */}
      <div className="relative z-10 mt-[clamp(28px,4vh,48px)] flex w-full justify-center">
        <button
          type="button"
          onClick={onContinueScroll}
          className="group inline-flex h-[53px] min-w-[238px] cursor-pointer items-center justify-center gap-3 rounded-full bg-white px-6 text-[13px] font-medium uppercase tracking-[0.04em] text-black transition-transform duration-300 ease-[cubic-bezier(0.35,0,0,1)] hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <span aria-hidden="true" className="text-[14px] leading-none">
            ↓
          </span>
          <span className="rolling-text">
            <span className="rolling-text__track">
              <span className="rolling-text__line">
                {HOME_COPY.endCta.continueLabel}
              </span>
              <span className="rolling-text__line">
                {HOME_COPY.endCta.continueLabel}
              </span>
            </span>
          </span>
          <span aria-hidden="true" className="text-[14px] leading-none">
            ↓
          </span>
        </button>
      </div>
    </section>
  );
}
