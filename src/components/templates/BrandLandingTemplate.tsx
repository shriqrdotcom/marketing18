"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Preloader } from "@/components/organisms/Preloader";
import { SiteHeader } from "@/components/organisms/SiteHeader";
import { MenuOverlay } from "@/components/organisms/MenuOverlay";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ShowreelSection } from "@/components/organisms/ShowreelSection";
import { ShowreelModal } from "@/components/organisms/ShowreelModal";

gsap.registerPlugin(ScrollTrigger);

interface AmbientAudioEngine {
  ctx: AudioContext;
  gain: GainNode;
  oscA: OscillatorNode;
  oscB: OscillatorNode;
}

export function BrandLandingTemplate() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AmbientAudioEngine | null>(null);
  const ribbonPathRef = useRef<SVGPathElement | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioActive, setAudioActive] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setRevealed(true);
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: prefersReduced ? 0.1 : 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const root = rootRef.current;
    const ctx = gsap.context(() => {
      if (!root) return;

      const boldGroup = root.querySelector<HTMLElement>("[data-bold-group]");
      const line1Words = root.querySelectorAll("[data-bold-word-1]");
      const line2Words = root.querySelectorAll("[data-bold-word-2]");
      const descWords = root.querySelectorAll("[data-desc-word]");
      const showreelFrame = root.querySelector<HTMLElement>(
        "[data-showreel-frame]"
      );
      const blueTint = root.querySelector<HTMLElement>("[data-reel-tint-blue]");
      const purpleTint = root.querySelector<HTMLElement>(
        "[data-reel-tint-purple]"
      );
      const vignette = root.querySelector<HTMLElement>("[data-reel-vignette]");
      const overlayWrap = root.querySelector<HTMLElement>(
        "[data-reel-overlay-wrap]"
      );
      const topCrosses = root.querySelectorAll(
        '[data-crosshair-row="top"] svg'
      );
      const bottomCrosses = root.querySelectorAll(
        '[data-crosshair-row="bottom"] svg'
      );
      const pathEl = ribbonPathRef.current;
      const totalLen = pathEl ? pathEl.getTotalLength() : 0;

      if (prefersReduced) {
        if (showreelFrame) gsap.set(showreelFrame, { clearProps: "all" });
        if (blueTint) gsap.set(blueTint, { opacity: 0 });
        if (purpleTint) gsap.set(purpleTint, { opacity: 0 });
        if (vignette) gsap.set(vignette, { opacity: 1 });
        if (overlayWrap) gsap.set(overlayWrap, { opacity: 1 });
        if (boldGroup) gsap.set(boldGroup, { opacity: 0 });
        return;
      }

      // Word-by-word opposite-direction reveal as Bold Ideas enters viewport
      if (line1Words.length > 0) {
        gsap.fromTo(
          line1Words,
          { yPercent: 105, x: -130 },
          {
            yPercent: 0,
            x: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#reel-stage",
              start: "top 72%",
              once: true,
            },
          }
        );
      }

      if (line2Words.length > 0) {
        gsap.fromTo(
          line2Words,
          { yPercent: -105 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#reel-stage",
              start: "top 68%",
              once: true,
            },
          }
        );
      }

      if (descWords.length > 0) {
        gsap.fromTo(
          descWords,
          { opacity: 0, yPercent: 55 },
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.55,
            stagger: 0.015,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "#reel-stage",
              start: "top 64%",
              once: true,
            },
          }
        );
      }

      // Unified single-card ScrollTrigger driving:
      // 1) Bold Ideas parallax exit upward
      // 2) Exact Lusion progressive draw-on cobalt ribbon (head draws -> tail chases -> exits top)
      // 3) Single video card morph: 42% left cobalt preview -> tilted purple-magenta warp -> full 2:1 frame
      // 4) PLAY [white pill] REEL & 5/5 crosshairs settling cleanly
      const isMobile = window.innerWidth < 768;

      const applyRibbon = (headFrac: number, tailFrac: number) => {
        if (!pathEl || totalLen <= 0) return;
        const h = Math.max(0, Math.min(1, headFrac));
        const t = Math.max(0, Math.min(h, tailFrac));
        const len = (h - t) * totalLen;
        if (len < 2) {
          pathEl.style.opacity = "0";
          pathEl.style.strokeDasharray = `0 ${totalLen * 2}`;
          pathEl.style.strokeDashoffset = "0";
          return;
        }
        pathEl.style.opacity = "1";
        pathEl.style.strokeDasharray = `${len} ${totalLen * 2}`;
        pathEl.style.strokeDashoffset = `${-t * totalLen}`;
      };

      // Initial resting preview card pose (Image 2: Bold Ideas settled, blue card bottom-left)
      const startScale = isMobile ? 0.86 : 0.43;
      const startY = isMobile ? 165 : 138;

      if (showreelFrame) {
        gsap.set(showreelFrame, {
          scale: startScale,
          y: startY,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          transformOrigin: "left center",
        });
      }
      if (topCrosses.length > 0) gsap.set(topCrosses, { opacity: 0, scale: 0.4 });
      if (bottomCrosses.length > 0)
        gsap.set(bottomCrosses, { opacity: 0, scale: 0.4 });

      ScrollTrigger.create({
        trigger: "#reel-stage",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          const p = self.progress;

          // 1) Bold Ideas text scrolls smoothly upward & clears out cleanly by p = 0.56
          if (boldGroup) {
            const textExit = gsap.utils.clamp(0, 1, p / 0.56);
            gsap.set(boldGroup, {
              y: -textExit * (window.innerHeight * 0.72),
              opacity: p < 0.48 ? 1 : gsap.utils.clamp(0, 1, 1 - (p - 0.48) / 0.14),
            });
          }

          // 2) Exact live Lusion progressive cobalt ribbon:
          //    p = 0.00..0.06: small rounded tip peeks in at left edge (Image 2!)
          //    p = 0.06..0.28: arcs diagonally behind "Brought" above blue card (Image 3!)
          //    p = 0.28..0.46: curves down behind blue card & exits bottom U-hook (Image 4!)
          //    p = 0.46..0.76: huge wide alpha loop arches above tilted purple Showreel (Image 5!)
          //    p = 0.76..1.00: trailing tail sweeps smoothly off leaving clean settled Showreel!
          const head = gsap.utils.clamp(0, 1, p * 1.38);
          const tail =
            p < 0.36
              ? 0
              : gsap.utils.clamp(0, 1, Math.pow((p - 0.36) / 0.62, 1.08));
          applyRibbon(head, tail);

          // 3) Single video card continuous morph (blue -> purple-magenta tilt -> clear flat 2:1)
          if (showreelFrame) {
            const expand = gsap.utils.clamp(0, 1, (p - 0.12) / 0.74);
            const easedExpand = gsap.parseEase("power2.inOut")(expand);
            // Mid-transition keystone warp peaks sharply around p = 0.52 (matching Image 5!)
            const warpBell = Math.sin(
              gsap.utils.clamp(0, 1, (p - 0.24) / 0.62) * Math.PI
            );

            gsap.set(showreelFrame, {
              scale: gsap.utils.interpolate(startScale, 1, easedExpand),
              y: gsap.utils.interpolate(startY, 0, easedExpand),
              rotateX: warpBell * 12,
              rotateY: warpBell * -9,
              rotateZ: warpBell * -2.2,
              skewX: warpBell * -3.5,
            });
          }

          // 4) Color tint shift: solid cobalt blue -> electric purple-magenta -> natural full color
          if (blueTint) {
            const blueFade = gsap.utils.clamp(0, 1, 1 - (p - 0.18) / 0.38);
            gsap.set(blueTint, { opacity: blueFade * 0.88 });
          }

          if (purpleTint) {
            const purpleBell = Math.sin(
              gsap.utils.clamp(0, 1, (p - 0.28) / 0.56) * Math.PI
            );
            gsap.set(purpleTint, { opacity: purpleBell * 0.78 });
          }

          if (vignette) {
            gsap.set(vignette, {
              opacity: gsap.utils.clamp(0, 1, (p - 0.6) / 0.28),
            });
          }

          // 5) PLAY [white pill] REEL & 5/5 crosshairs fade/scale smoothly into settled Showreel
          if (overlayWrap) {
            const op = gsap.utils.clamp(0, 1, (p - 0.72) / 0.22);
            gsap.set(overlayWrap, {
              opacity: op,
              scale: gsap.utils.interpolate(0.84, 1, op),
            });
          }

          if (topCrosses.length > 0 || bottomCrosses.length > 0) {
            const cp = gsap.utils.clamp(0, 1, (p - 0.78) / 0.18);
            if (topCrosses.length > 0) {
              gsap.set(topCrosses, {
                opacity: cp,
                scale: gsap.utils.interpolate(0.4, 1, cp),
              });
            }
            if (bottomCrosses.length > 0) {
              gsap.set(bottomCrosses, {
                opacity: cp,
                scale: gsap.utils.interpolate(0.4, 1, cp),
              });
            }
          }
        },
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (menuOpen || modalOpen) lenis.stop();
    else lenis.start();
  }, [menuOpen, modalOpen]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.oscA.stop();
          audioRef.current.oscB.stop();
          void audioRef.current.ctx.close();
        } catch {}
        audioRef.current = null;
      }
    };
  }, []);

  const handleAudioToggle = useCallback(() => {
    if (!audioRef.current) {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      const oscA = ctx.createOscillator();
      oscA.type = "sine";
      oscA.frequency.value = 110;

      const oscB = ctx.createOscillator();
      oscB.type = "triangle";
      oscB.frequency.value = 164.81;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      oscA.start();
      oscB.start();
      audioRef.current = { ctx, gain, oscA, oscB };
    }

    const engine = audioRef.current;
    if (engine.ctx.state === "suspended") void engine.ctx.resume();

    setAudioActive((prev) => {
      const next = !prev;
      const now = engine.ctx.currentTime;
      engine.gain.gain.cancelScheduledValues(now);
      engine.gain.gain.setTargetAtTime(next ? 0.045 : 0.0001, now, 0.18);
      return next;
    });
  }, []);

  const scrollToTarget = useCallback((target: "top" | "showreel") => {
    const lenis = lenisRef.current;
    const selector = target === "top" ? "#top" : "#reel-stage";
    if (lenis) lenis.scrollTo(selector, { duration: 1.15 });
    else document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleBrandClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      setMenuOpen(false);
      scrollToTarget("top");
    },
    [scrollToTarget]
  );

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen w-full overflow-x-clip bg-[#F0F1FA] text-black"
    >
      <Preloader onComplete={handlePreloaderComplete} />

      <SiteHeader
        audioActive={audioActive}
        menuOpen={menuOpen}
        revealed={revealed}
        onBrandClick={handleBrandClick}
        onAudioToggle={handleAudioToggle}
        onTalkClick={() => {
          setMenuOpen(false);
          setModalOpen(true);
        }}
        onMenuToggle={() => setMenuOpen((prev) => !prev)}
      />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={scrollToTarget}
        onOpenReelModal={() => setModalOpen(true)}
      />

      <main className="relative z-10 w-full">
        <HeroSection
          revealed={revealed}
          onScrollToReel={() => scrollToTarget("showreel")}
        />
        <ShowreelSection
          onOpenModal={() => setModalOpen(true)}
          ribbonPathRef={ribbonPathRef}
        />
      </main>

      <ShowreelModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
