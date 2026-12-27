"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CrosshairGridRow } from "@/components/molecules/CrosshairGridRow";
import { PlayReelOverlay } from "@/components/molecules/PlayReelOverlay";
import { BlueRibbonCanvas } from "@/components/organisms/BlueRibbonCanvas";
import { HOME_COPY } from "@/data/homeContent";
import type { ShowreelSectionProps } from "@/types/home";

export type { ShowreelSectionProps };

gsap.registerPlugin(ScrollTrigger);

const DESC_WORDS = HOME_COPY.showreel.description.split(" ");
const TITLE_LINE1_WORDS = HOME_COPY.showreel.titleLine1.split(" ");
const TITLE_LINE2_WORDS = HOME_COPY.showreel.titleLine2.split(" ");

export function ShowreelSection({
  onOpenModal,
  onApproachClick,
  ribbonPathRef,
}: ShowreelSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const p = vid.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }, []);

  // Scrub progressive grey-to-black word highlight across description paragraph
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      const words = section.querySelectorAll<HTMLElement>("[data-desc-word]");
      if (words.length === 0) return;

      if (prefersReduced) {
        gsap.set(words, { color: "#000000" });
        return;
      }

      gsap.set(words, { color: "rgba(0, 0, 0, 0.32)" });
      gsap.to(words, {
        color: "#000000",
        stagger: 0.04,
        ease: "none",
        scrollTrigger: {
          trigger: "#reel-stage",
          start: "top 68%",
          end: "top 8%",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home-reel"
      ref={sectionRef}
      aria-label="Bold Ideas and Showreel"
      className="relative z-10 w-full bg-transparent"
    >
      <div
        id="reel-stage"
        className="relative w-full"
        style={{ height: "235svh" }}
      >
        <div
          id="reel-sticky"
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden px-[var(--base-padding-x)]"
        >
          {/* Giant flat matte cobalt-blue progressive draw-on ribbon */}
          <BlueRibbonCanvas pathRef={ribbonPathRef} />

          {/* Bold Ideas editorial text layer */}
          <div
            id="bold-ideas"
            data-bold-group=""
            className="pointer-events-none absolute inset-x-0 top-[clamp(76px,10vh,112px)] z-10 grid w-full grid-cols-12 gap-x-[var(--grid-gap)] px-[var(--base-padding-x)] will-change-transform"
          >
            <h2
              id="home-reel-title"
              data-bold-title=""
              className="col-span-12 m-0 text-[clamp(44px,9.6vw,152px)] font-normal leading-[0.98] tracking-[-0.02em] text-black"
            >
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="block md:pl-[calc(var(--grid-space)*2+var(--grid-gap)*2)]">
                  {TITLE_LINE1_WORDS.map((word, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 ? " " : null}
                      <span
                        data-bold-word-1=""
                        className="inline-block will-change-transform"
                      >
                        {word}
                      </span>
                    </React.Fragment>
                  ))}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="block">
                  {TITLE_LINE2_WORDS.map((word, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 ? " " : null}
                      <span
                        data-bold-word-2=""
                        className="inline-block will-change-transform"
                      >
                        {word}
                      </span>
                    </React.Fragment>
                  ))}
                </span>
              </span>
            </h2>

            {/* Right column copy (explicit space text nodes + scrubbed grey-to-black highlight) + OUR APPROACH pill */}
            <div
              id="home-reel-content"
              className="pointer-events-auto col-span-12 mt-[clamp(22px,3.6vh,46px)] flex flex-col items-start md:col-span-6 md:col-start-7"
            >
              <p
                data-bold-desc=""
                className="m-0 max-w-[564px] text-[clamp(15px,1.4vw,22px)] font-normal leading-[1.4] text-[rgba(0,0,0,0.32)]"
              >
                {DESC_WORDS.map((word, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 ? " " : null}
                    <span
                      data-desc-word=""
                      className="inline-block will-change-transform"
                    >
                      {word}
                    </span>
                  </React.Fragment>
                ))}
              </p>

              <button
                id="home-reel-cta"
                type="button"
                onClick={onApproachClick}
                data-approach-btn=""
                className="lusion-approach-cta mt-[clamp(20px,2.8vh,36px)]"
              >
                <span aria-hidden="true" className="lusion-approach-cta__dot" />
                <span className="lusion-approach-cta__text">
                  {HOME_COPY.showreel.ctaLabel}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="none"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="lusion-approach-cta__arrow"
                >
                  <path
                    stroke="#ffffff"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M2.343 8h11.314m0 0L8.673 3.016M13.657 8l-4.984 4.984"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Single continuous morphing Showreel stage */}
          <div
            className="relative z-10 mx-auto flex w-full flex-col pt-[36px]"
            style={{ perspective: "1300px" }}
          >
            {/* Top 5 '+' crosshairs */}
            <CrosshairGridRow
              position="top"
              count={5}
              size={14}
              strokeWidth={1.75}
              color="#000000"
              className="mb-[14px]"
            />

            <div
              ref={videoContainerRef}
              data-showreel-frame=""
              className="relative aspect-[2/1] w-full origin-left overflow-hidden rounded-[var(--global-border-radius)] bg-[#1A2FFB] will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              <video
                ref={videoRef}
                src="/videos/showreel.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label="Lusion 3D visual storytelling showreel preview"
                className="h-full w-full object-cover"
              />

              {/* Layer A: Vivid cobalt-blue duotone tint */}
              <div
                data-reel-tint-blue=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(125deg, rgba(26, 47, 251, 0.92) 0%, rgba(46, 71, 255, 0.85) 100%)",
                  mixBlendMode: "screen",
                  opacity: 0.88,
                }}
              />

              {/* Layer B: Purple-to-magenta gradient tint */}
              <div
                data-reel-tint-purple=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(110deg, rgba(136, 50, 247, 0.86) 0%, rgba(208, 36, 146, 0.82) 68%, rgba(68, 101, 255, 0.65) 100%)",
                  mixBlendMode: "screen",
                  opacity: 0,
                }}
              />

              {/* Subtle depth vignette */}
              <div
                data-reel-vignette=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(10,11,20,0.16)_0%,rgba(10,11,20,0.06)_58%,rgba(10,11,20,0.28)_100%)]"
                style={{ opacity: 0 }}
              />

              {/* PLAY [white pill] REEL overlay */}
              <div
                data-reel-overlay-wrap=""
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                style={{ opacity: 0 }}
              >
                <PlayReelOverlay
                  onPlay={onOpenModal}
                  containerRef={videoContainerRef}
                />
              </div>
            </div>

            {/* Bottom 5 '+' crosshairs */}
            <CrosshairGridRow
              position="bottom"
              count={5}
              size={14}
              strokeWidth={1.75}
              color="#000000"
              className="mt-[14px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
