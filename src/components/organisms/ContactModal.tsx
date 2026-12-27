"use client";

import React, { useEffect, useRef, useState } from "react";
import { FOOTER_INFO } from "@/data/homeContent";
import type { ContactModalProps } from "@/types/home";

export type { ContactModalProps };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Restore focus on close & manage initial focus + Escape + Tab focus trap
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = window.setTimeout(() => {
      if (submitted) {
        closeButtonRef.current?.focus();
      } else {
        nameInputRef.current?.focus();
      }
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose, submitted]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Please enter your name.";
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!message.trim()) {
      nextErrors.message = "Please tell us a little about your project.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setMessage("");
    setErrors({});
    setSubmitted(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#0A0B14]/88 p-4 backdrop-blur-xl sm:p-8"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[780px] overflow-hidden rounded-[20px] bg-white p-6 text-black shadow-[0_32px_96px_rgba(0,0,0,0.45)] sm:p-10"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.08em] text-black/55">
              <span className="h-[6px] w-[6px] rounded-full bg-[#1A2FFB]" />
              Project Inquiry
            </span>
            <h2
              id="contact-modal-title"
              className="mt-2 text-[clamp(28px,3.6vw,44px)] font-normal leading-[1.08] tracking-[-0.02em] text-black"
            >
              Let&apos;s work together!
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project inquiry modal"
            className="inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#E4E6EF] text-black transition-colors duration-200 hover:bg-[#1A2FFB] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.5 4.5l9 9m0-9-9 9"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Direct studio contact channels */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-black/10 py-4 sm:grid-cols-2">
          <div>
            <p className="m-0 text-[12px] uppercase tracking-[0.06em] text-black/55">
              {FOOTER_INFO.generalEnquiriesLabel}
            </p>
            <a
              href={`mailto:${FOOTER_INFO.generalEnquiriesEmail}`}
              className="mt-1 inline-block text-[18px] font-normal text-black transition-colors duration-200 hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
            >
              {FOOTER_INFO.generalEnquiriesEmail}
            </a>
          </div>
          <div>
            <p className="m-0 text-[12px] uppercase tracking-[0.06em] text-black/55">
              {FOOTER_INFO.newBusinessLabel}
            </p>
            <a
              href={`mailto:${FOOTER_INFO.newBusinessEmail}`}
              className="mt-1 inline-block text-[18px] font-normal text-black transition-colors duration-200 hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
            >
              {FOOTER_INFO.newBusinessEmail}
            </a>
          </div>
        </div>

        {/* Client-side validated inquiry form / local confirmation */}
        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-7 rounded-[16px] bg-[#F0F1FA] p-6 sm:p-8"
          >
            <div className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#1A2FFB] text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4.5 10.5 8.25 14.25 15.5 6.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="mt-4 text-[22px] font-normal leading-[1.3] text-black">
              Inquiry received locally — we&apos;ll be in touch.
            </p>
            <p className="mt-2 text-[14px] text-black/65">
              Thank you, {name.trim()}. You can also reach our studio directly
              at{" "}
              <a
                href={`mailto:${FOOTER_INFO.newBusinessEmail}`}
                className="underline decoration-black/30 underline-offset-4 hover:text-[#1A2FFB]"
              >
                {FOOTER_INFO.newBusinessEmail}
              </a>
              .
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer rounded-full bg-white px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.06em] text-black transition-colors hover:bg-[#E4E6EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
              >
                Send another inquiry
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full bg-[#2B2E3A] px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.06em] text-white transition-colors hover:bg-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.06em] text-black/70"
                >
                  Your name
                </label>
                <input
                  ref={nameInputRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name)
                      setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Alex Mercer"
                  aria-invalid={errors.name ? "true" : "false"}
                  aria-describedby={
                    errors.name ? "contact-name-error" : undefined
                  }
                  className="h-[52px] w-full rounded-[14px] bg-[#F0F1FA] px-4 text-[15px] text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-[#1A2FFB]"
                />
                {errors.name ? (
                  <p
                    id="contact-name-error"
                    role="alert"
                    className="mt-1.5 text-[12px] font-medium text-[#C81E3A]"
                  >
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.06em] text-black/70"
                >
                  Your email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email)
                      setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="alex@company.com"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={
                    errors.email ? "contact-email-error" : undefined
                  }
                  className="h-[52px] w-full rounded-[14px] bg-[#F0F1FA] px-4 text-[15px] text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-[#1A2FFB]"
                />
                {errors.email ? (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-1.5 text-[12px] font-medium text-[#C81E3A]"
                  >
                    {errors.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-[12px] font-medium uppercase tracking-[0.06em] text-black/70"
              >
                Project brief
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message)
                    setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Tell us about your vision, timeline, and goals..."
                aria-invalid={errors.message ? "true" : "false"}
                aria-describedby={
                  errors.message ? "contact-message-error" : undefined
                }
                className="w-full resize-y rounded-[14px] bg-[#F0F1FA] p-4 text-[15px] text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-[#1A2FFB]"
              />
              {errors.message ? (
                <p
                  id="contact-message-error"
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-[#C81E3A]"
                >
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="m-0 text-[12px] text-black/55">
                Bristol, UK — Worldwide collaborations
              </p>
              <button
                type="submit"
                className="inline-flex h-[48px] cursor-pointer items-center gap-3 rounded-full bg-[#2B2E3A] px-7 text-[14px] font-medium uppercase tracking-[0.04em] text-white transition-colors duration-250 hover:bg-[#0016EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
              >
                <span>Send Inquiry</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.343 8h11.314m0 0-4.984-4.984M13.657 8l-4.984 4.984"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
