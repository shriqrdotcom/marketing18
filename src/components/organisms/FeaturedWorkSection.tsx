"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { FEATURED_PROJECTS, HOME_COPY } from "@/data/homeContent";
import { ProjectCard } from "@/components/molecules/ProjectCard";
import type { FeaturedProject, FeaturedWorkSectionProps } from "@/types/home";

const FILTER_TAGS = [
  "ALL",
  "3D",
  "WEB",
  "CONCEPT",
  "ANIMATION",
  "AR",
  "WEB3",
] as const;

type FilterTag = (typeof FILTER_TAGS)[number];

interface ProjectPreviewModalProps {
  project: FeaturedProject | null;
  onClose: () => void;
}

function ProjectPreviewModal({ project, onClose }: ProjectPreviewModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project preview`}
      onClick={onClose}
      className="fixed inset-0 z-[160] flex items-center justify-center bg-[#0A0B14]/88 p-4 backdrop-blur-lg sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90svh] w-full max-w-[920px] flex-col overflow-y-auto rounded-[20px] shadow-[0_32px_96px_rgba(0,0,0,0.5)]"
        style={{
          backgroundColor: project.bgColor,
          color: project.textColor,
        }}
      >
        {/* Top artwork frame */}
        <div className="relative aspect-[634/400] w-full shrink-0 overflow-hidden bg-black/20">
          <Image
            src={project.imageSrc}
            alt={project.title}
            fill
            sizes="(max-width: 960px) 100vw, 920px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="absolute right-4 top-4 inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-full bg-black/75 px-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-white backdrop-blur-md transition-colors hover:bg-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            CLOSE
            <span aria-hidden="true" className="text-[15px] leading-none">
              ×
            </span>
          </button>
        </div>

        {/* Details body */}
        <div className="flex flex-col gap-5 p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 font-[family-name:var(--font-ibm-plex-mono)] text-[12px] font-medium uppercase tracking-[0.05em] opacity-80">
              {project.categories}
            </p>
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.06em] opacity-80">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 rounded-full border border-current/40"
                style={{ backgroundColor: project.bgColor }}
              />
              <span>THEME {project.bgColor}</span>
            </div>
          </div>

          <h3 className="m-0 text-[clamp(28px,4vw,52px)] font-normal leading-[1.08] tracking-[-0.02em]">
            {project.title}
          </h3>

          <p className="m-0 max-w-[64ch] text-[clamp(15px,1.25vw,19px)] leading-[1.55] opacity-90">
            {project.summary}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-current/25 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.06em]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AllProjectsModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: FeaturedProject) => void;
}

function AllProjectsModal({
  open,
  onClose,
  onSelectProject,
}: AllProjectsModalProps) {
  const [activeTag, setActiveTag] = useState<FilterTag>("ALL");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filteredProjects = useMemo(() => {
    if (activeTag === "ALL") return FEATURED_PROJECTS;
    return FEATURED_PROJECTS.filter((p) => p.tags.includes(activeTag));
  }, [activeTag]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="All Projects Archive"
      onClick={onClose}
      className="fixed inset-0 z-[140] flex items-end justify-center bg-[#0A0B14]/72 backdrop-blur-md sm:items-center sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92svh] w-full max-w-[1260px] flex-col overflow-hidden rounded-t-[20px] bg-[#F0F1FA] text-black shadow-[0_32px_96px_rgba(0,0,0,0.45)] sm:rounded-[20px]"
      >
        {/* Header & Filters */}
        <div className="flex flex-col gap-5 border-b border-black/10 px-6 py-6 sm:px-10 sm:py-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="m-0 font-[family-name:var(--font-ibm-plex-mono)] text-[11.5px] font-medium uppercase tracking-[0.06em] text-black/60">
                STUDIO INDEX ({filteredProjects.length} /{" "}
                {FEATURED_PROJECTS.length})
              </p>
              <h3 className="m-0 mt-1 text-[clamp(28px,3.6vw,48px)] font-normal leading-[1.05] tracking-[-0.02em]">
                {HOME_COPY.featured.allProjectsTitle}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close all projects archive"
              className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#2B2E3A] px-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:bg-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
            >
              CLOSE
              <span aria-hidden="true" className="text-[15px] leading-none">
                ×
              </span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_TAGS.map((tag) => {
              const isSelected = activeTag === tag;
              return (
                <button
                  key={tag}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveTag(tag)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-[12px] font-medium uppercase tracking-[0.05em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB] ${
                    isSelected
                      ? "bg-[#1A2FFB] text-white"
                      : "bg-white text-black hover:bg-[#E4E6EF]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Project Grid */}
        <div className="grid flex-1 grid-cols-1 gap-x-[var(--grid-gap)] gap-y-10 overflow-y-auto px-6 py-8 sm:grid-cols-2 sm:px-10 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={(selected) => {
                onClose();
                onSelectProject(selected);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function FeaturedWorkSection({
  onProjectSelect,
}: FeaturedWorkSectionProps) {
  const [selectedProject, setSelectedProject] =
    useState<FeaturedProject | null>(null);
  const [allProjectsOpen, setAllProjectsOpen] = useState(false);

  const handleSelectProject = (project: FeaturedProject) => {
    setSelectedProject(project);
    onProjectSelect?.(project);
  };

  return (
    <section
      id="home-featured"
      aria-label="Featured Work"
      className="relative z-10 w-full bg-[#F0F1FA] px-[var(--base-padding-x)] py-[clamp(50px,5vw,80px)] text-black"
    >
      {/* Top Header Row */}
      <div className="mb-[clamp(36px,4.2vw,68px)] flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="m-0 text-[clamp(48px,8vw,115.2px)] font-normal leading-[0.9] tracking-[-0.02em] text-black">
          {HOME_COPY.featured.title}
        </h2>

        <p className="m-0 max-w-[302px] text-[12.96px] font-medium uppercase leading-[1.4] tracking-[0.02em] text-black/85">
          {HOME_COPY.featured.subtitle}
        </p>
      </div>

      {/* 2-Column Featured Projects Grid */}
      <div className="grid grid-cols-1 gap-x-[var(--grid-gap)] gap-y-[clamp(44px,4.5vw,76px)] md:grid-cols-2">
        {FEATURED_PROJECTS.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onSelect={handleSelectProject}
          />
        ))}
      </div>

      {/* Bottom Centered CTA */}
      <div
        id="home-featured-cta"
        className="mt-[clamp(56px,7.5vw,108px)] flex w-full justify-center"
      >
        <button
          type="button"
          onClick={() => setAllProjectsOpen(true)}
          className="lusion-approach-cta"
        >
          <span aria-hidden="true" className="lusion-approach-cta__dot" />
          <span className="lusion-approach-cta__text">
            {HOME_COPY.featured.ctaLabel}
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

      {/* Co-located Interactive Modals */}
      <AllProjectsModal
        open={allProjectsOpen}
        onClose={() => setAllProjectsOpen(false)}
        onSelectProject={handleSelectProject}
      />

      <ProjectPreviewModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
