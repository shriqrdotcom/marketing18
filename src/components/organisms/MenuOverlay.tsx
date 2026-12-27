"use client";

import React, { useEffect } from "react";
import { NewsletterForm } from "@/components/molecules/NewsletterForm";
import { HOME_COPY, MENU_NAV_ITEMS } from "@/data/homeContent";
import type { MenuNavAction, MenuOverlayProps } from "@/types/home";

export type { MenuOverlayProps };

function MenuArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.5 10h13m0 0-5.25-5.25M16.5 10l-5.25 5.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LucyMascotSvg() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="28"
      height="38"
      viewBox="0 0 28 38"
      fill="none"
      aria-hidden="true"
      className="h-[38px] w-[28px] shrink-0"
    >
      {/* Stylized white geometric mascot silhouette */}
      <path
        d="M7.5 12.5 5.5 3.2c-.2-.9.8-1.5 1.5-.9l5.2 4.6c1.1-.3 2.5-.3 3.6 0l5.2-4.6c.7-.6 1.7 0 1.5.9l-2 9.3c2.4 2.1 3.8 5.2 3.8 8.7 0 6.8-4.6 12.3-10.3 12.3S3.7 28 3.7 21.2c0-3.5 1.4-6.6 3.8-8.7Z"
        fill="#FFFFFF"
      />
      <ellipse cx="10.2" cy="19.5" rx="1.6" ry="2.4" fill="#000000" />
      <ellipse cx="17.8" cy="19.5" rx="1.6" ry="2.4" fill="#000000" />
      <path
        d="M12.3 24.4c1.1.9 2.3.9 3.4 0"
        stroke="#000000"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MenuOverlay({
  open,
  activeTarget = "top",
  onClose,
  onNavigate,
  onOpenContactModal,
}: MenuOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleNavClick = (action: MenuNavAction) => {
    onClose();
    if (action === "contact") {
      window.setTimeout(onOpenContactModal, 140);
      return;
    }
    window.setTimeout(() => onNavigate(action), 140);
  };

  return (
    <>
      {/* Click-outside dismissal backdrop */}
      {open ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/15 backdrop-blur-[2px] transition-opacity duration-300"
        />
      ) : null}

      <div
        id="header-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Primary navigation"
        aria-hidden={!open}
        className={`fixed right-[var(--base-padding-x)] top-[calc(var(--base-padding-y)+56px)] z-40 flex w-[calc(100vw-40px)] max-w-[326px] flex-col gap-[10px] transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-[326px] ${
          open
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "pointer-events-none invisible -translate-y-2 opacity-0"
        }`}
      >
        {/* Card 1: Primary Single-Page Navigation */}
        <nav
          aria-label="Site sections"
          className="rounded-[var(--prim-radius-menu,10px)] bg-white p-[24px] shadow-[0_16px_44px_rgba(0,0,0,0.08)]"
        >
          <ul className="m-0 flex list-none flex-col gap-[14px] p-0">
            {MENU_NAV_ITEMS.map((item) => {
              const isActive = item.action === activeTarget;
              return (
                <li key={item.action}>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => handleNavClick(item.action)}
                    className="menu-card-link group cursor-pointer bg-transparent py-1 text-left text-[26px] font-normal uppercase leading-[1.08] tracking-[-0.01em] text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A2FFB]"
                  >
                    <span className="menu-card-link__roll">
                      <span className="menu-card-link__track">
                        <span className="menu-card-link__line">{item.label}</span>
                        <span className="menu-card-link__line text-[#1A2FFB]">
                          {item.label}
                        </span>
                      </span>
                    </span>

                    <span className="relative flex h-[20px] w-[20px] items-center justify-center">
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="h-[7px] w-[7px] rounded-full bg-black transition-opacity duration-200 group-hover:opacity-0"
                        />
                      ) : null}
                      <span className="menu-card-link__arrow absolute inset-0 flex items-center justify-center text-[#1A2FFB]">
                        <MenuArrowIcon className="h-[18px] w-[18px]" />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Card 2: Newsletter Subscription */}
        <div className="rounded-[var(--prim-radius-menu,10px)] bg-white p-[24px] shadow-[0_16px_44px_rgba(0,0,0,0.08)]">
          <p className="m-0 mb-5 text-[30px] font-normal leading-[1.14] tracking-[-0.015em] text-black">
            {HOME_COPY.newsletter.headingLines.map((line, idx) => (
              <span key={idx} className="block">
                {line}
              </span>
            ))}
          </p>
          <NewsletterForm idPrefix="menu" />
        </div>

        {/* Card 3: External LABS Portal */}
        <a
          href={HOME_COPY.header.labsHref}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={open ? 0 : -1}
          aria-label="Visit Lusion Labs in a new tab"
          className="group flex items-center justify-between rounded-[var(--prim-radius-menu,10px)] bg-black px-[24px] py-[20px] text-white shadow-[0_16px_44px_rgba(0,0,0,0.16)] transition-colors duration-250 hover:bg-[#14151B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
        >
          <span className="flex items-center gap-4">
            <LucyMascotSvg />
            <span className="rolling-text text-[26px] font-normal uppercase leading-none tracking-[-0.01em] text-white">
              <span className="rolling-text__track">
                <span className="rolling-text__line">
                  {HOME_COPY.header.labsLabel}
                </span>
                <span className="rolling-text__line text-[#36C2FF]">
                  {HOME_COPY.header.labsLabel}
                </span>
              </span>
            </span>
          </span>

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="h-[18px] w-[18px] text-white transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <path
              d="M5.5 14.5 14.5 5.5m0 0H7.25m7.25 0v7.25"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>

        {/* Card 4: Mobile-only Let's Talk Card */}
        <button
          id="header-menu-talk"
          type="button"
          tabIndex={open ? 0 : -1}
          onClick={() => {
            onClose();
            window.setTimeout(onOpenContactModal, 140);
          }}
          className="flex cursor-pointer items-center justify-between rounded-[var(--prim-radius-menu,10px)] bg-white px-[26px] py-[20px] text-left text-[20px] font-normal text-black shadow-[0_16px_44px_rgba(0,0,0,0.08)] transition-colors duration-200 hover:bg-[#1A2FFB] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB] sm:hidden"
        >
          <span>{HOME_COPY.header.mobileTalk}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="h-[18px] w-[18px]"
          >
            <path
              d="M3.5 5.25A2.25 2.25 0 0 1 5.75 3h8.5a2.25 2.25 0 0 1 2.25 2.25v6.5A2.25 2.25 0 0 1 14.25 14H8.2l-3.7 3v-3.15a2.25 2.25 0 0 1-1-1.88V5.25Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </>
  );
}
