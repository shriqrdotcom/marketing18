"use client";

import React from "react";
import { FOOTER_INFO, HOME_COPY, SOCIAL_LINKS } from "@/data/homeContent";
import { NewsletterForm } from "@/components/molecules/NewsletterForm";
import type { SiteFooterProps } from "@/types/home";

export function SiteFooter({ onScrollToTop }: SiteFooterProps) {
  return (
    <footer
      id="footer-section"
      className="relative z-10 w-full bg-[#FFFFFF] px-[var(--base-padding-x)] py-[clamp(48px,5vw,80px)] text-black"
    >
      {/* Middle 12-Column Grid */}
      <div className="grid grid-cols-12 gap-x-[var(--grid-gap)] gap-y-10">
        {/* Col 1-2: Bristol Address */}
        <div className="col-span-12 sm:col-span-6 md:col-span-2">
          <a
            href={FOOTER_INFO.addressHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-[18px] font-normal leading-[1.4] text-black transition-colors duration-200 hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A2FFB]"
          >
            {FOOTER_INFO.addressLines.map((line, idx) => (
              <span key={idx} className="block">
                {line}
              </span>
            ))}
          </a>
        </div>

        {/* Col 3-4: Socials & Emails */}
        <div className="col-span-12 flex flex-col gap-8 sm:col-span-6 md:col-span-3 md:col-start-3">
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-[18px] font-normal leading-[1.4] text-black transition-colors duration-200 hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
                >
                  <span>{social.label}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-[15px] opacity-0 transition-all duration-200 -translate-x-1 translate-y-0.5 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-5">
            <div>
              <p className="m-0 text-[14.4px] font-normal leading-[1.35] text-black/55">
                {FOOTER_INFO.generalEnquiriesLabel}
              </p>
              <a
                href={`mailto:${FOOTER_INFO.generalEnquiriesEmail}`}
                className="blue-line-sweep mt-0.5 inline-block text-[18px] font-normal leading-[1.4] text-black hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
              >
                {FOOTER_INFO.generalEnquiriesEmail}
              </a>
            </div>

            <div>
              <p className="m-0 text-[14.4px] font-normal leading-[1.35] text-black/55">
                {FOOTER_INFO.newBusinessLabel}
              </p>
              <a
                href={`mailto:${FOOTER_INFO.newBusinessEmail}`}
                className="blue-line-sweep mt-0.5 inline-block text-[18px] font-normal leading-[1.4] text-black hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
              >
                {FOOTER_INFO.newBusinessEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Col 7-12: Newsletter Subscription */}
        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <h2 className="m-0 text-[clamp(30px,3.375vw,48.6px)] font-normal leading-[1.15] tracking-[-0.015em] text-black">
            <span className="block">{HOME_COPY.newsletter.headingLines[0]}</span>
            <span className="block">{HOME_COPY.newsletter.headingLines[1]}</span>
          </h2>

          <NewsletterForm
            idPrefix="footer"
            className="mt-[clamp(20px,2.2vw,32px)] max-w-[486px]"
          />
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mt-[clamp(40px,4.5vw,64px)] grid grid-cols-12 items-center gap-x-[var(--grid-gap)] gap-y-4 pt-4">
        <p className="col-span-12 m-0 text-[14.4px] font-normal leading-[1.4] text-black/75 sm:col-span-6 md:col-span-4">
          {FOOTER_INFO.copyright}
        </p>

        <div className="col-span-12 sm:col-span-6 md:col-span-3">
          <a
            href={FOOTER_INFO.rndHref}
            target="_blank"
            rel="noopener noreferrer"
            className="blue-line-sweep inline-block text-[14.4px] font-normal leading-[1.4] text-black/75 hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
          >
            {FOOTER_INFO.rndLabel}
          </a>
        </div>

        <p className="col-span-8 m-0 text-[14.4px] font-normal leading-[1.4] text-black/75 sm:col-span-6 md:col-span-3">
          {FOOTER_INFO.builtBy}
        </p>

        <div className="col-span-4 flex justify-end sm:col-span-6 md:col-span-2">
          <button
            type="button"
            onClick={onScrollToTop}
            aria-label="Scroll to top"
            className="group inline-flex h-[54px] w-[54px] cursor-pointer items-center justify-center rounded-full bg-black text-white transition-colors duration-300 ease-[cubic-bezier(0.35,0,0,1)] hover:bg-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A2FFB]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-y-0.5"
            >
              <path
                d="M10 16V4m0 0-5 5m5-5 5 5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
