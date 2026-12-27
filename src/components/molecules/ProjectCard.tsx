"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ProjectCardProps } from "@/types/home";

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const scrambleRafRef = useRef<number>(0);
  const hasEnteredRef = useRef(false);

  const [displayTags, setDisplayTags] = useState(project.categories);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const runScramble = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayTags(project.categories);
      return;
    }

    if (scrambleRafRef.current) {
      window.cancelAnimationFrame(scrambleRafRef.current);
    }

    const target = project.categories;
    const durationMs = 420;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const revealedCount = Math.floor(progress * target.length);

      let next = "";
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (ch === " " || ch === "•" || ch === ":" || ch === "-") {
          next += ch;
        } else if (i < revealedCount) {
          next += ch;
        } else {
          next +=
            SCRAMBLE_GLYPHS[
              Math.floor((i * 7 + elapsed * 0.06) % SCRAMBLE_GLYPHS.length)
            ];
        }
      }

      setDisplayTags(next);

      if (progress < 1) {
        scrambleRafRef.current = window.requestAnimationFrame(tick);
      } else {
        setDisplayTags(target);
      }
    };

    scrambleRafRef.current = window.requestAnimationFrame(tick);
  }, [project.categories]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasEnteredRef.current) {
            hasEnteredRef.current = true;
            runScramble();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (scrambleRafRef.current) {
        window.cancelAnimationFrame(scrambleRafRef.current);
      }
    };
  }, [runScramble]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 6.5).toFixed(2)),
      ry: Number((nx * 6.5).toFixed(2)),
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    runScramble();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onSelect(project)}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={`Preview ${project.title}`}
      className="project-card group flex w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A2FFB]"
    >
      {/* Image frame: aspect 634/400, 15px radius, subtle 3D tilt + 1.04 scale */}
      <div
        className="relative aspect-[634/400] w-full overflow-hidden rounded-[var(--prim-radius-card,15px)] transition-transform duration-300 ease-[cubic-bezier(0.35,0,0,1)] will-change-transform"
        style={{
          backgroundColor: project.bgColor,
          transform: isHovered
            ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            : "perspective(900px) rotateX(0deg) rotateY(0deg)",
        }}
      >
        <Image
          src={project.imageSrc}
          alt={project.title}
          fill
          sizes="(max-width: 767px) 100vw, 45vw"
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.35,0,0,1)] group-hover:scale-[1.04]"
        />
      </div>

      {/* Uppercase discipline tag line */}
      <p
        aria-label={project.categories}
        className="project-item-line-1 mt-[clamp(14px,1.35vw,20px)] mb-0 font-[family-name:var(--font-ibm-plex-mono)] text-[12.96px] font-medium uppercase leading-[1.35] tracking-[0.04em] text-black/75"
      >
        {displayTags}
      </p>

      {/* Title row with sliding arrow */}
      <div className="project-item-line-2 relative mt-[4px] flex items-center overflow-hidden">
        <span
          aria-hidden="true"
          className="project-card-arrow absolute left-0 text-black"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            className="h-[0.78em] w-[0.78em] text-[clamp(24px,3vw,43.2px)]"
          >
            <path
              d="M4 12h16m0 0-6.5-6.5M20 12l-6.5 6.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <h3 className="project-card-title m-0 text-[clamp(24px,3vw,43.2px)] font-normal leading-[1.15] tracking-[-0.02em] text-black">
          {project.title}
        </h3>
      </div>
    </button>
  );
}
