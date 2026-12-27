"use client";

import React, { useState } from "react";
import { HOME_COPY } from "@/data/homeContent";
import type { NewsletterFormProps } from "@/types/home";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm({
  idPrefix,
  className = "",
}: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const inputId = `${idPrefix}-newsletter-email`;
  const feedbackId = `${idPrefix}-newsletter-feedback`;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError(HOME_COPY.newsletter.emptyError);
      setSubmitted(false);
      return;
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError(HOME_COPY.newsletter.invalidError);
      setSubmitted(false);
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (error) setError(null);
    if (submitted) setSubmitted(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`w-full ${className}`.trim()}
    >
      <div className="relative flex h-[63px] w-full items-center rounded-[var(--prim-radius-input,16.2px)] bg-[#F0F1FA] pr-2 transition-shadow duration-200 focus-within:ring-2 focus-within:ring-[#1A2FFB]">
        <label htmlFor={inputId} className="sr-only">
          {HOME_COPY.newsletter.placeholder}
        </label>
        <input
          id={inputId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={handleChange}
          placeholder={HOME_COPY.newsletter.placeholder}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error || submitted ? feedbackId : undefined}
          className="h-full min-w-0 flex-1 rounded-[var(--prim-radius-input,16.2px)] bg-transparent pl-5 pr-2 text-[16px] font-normal text-black placeholder:text-black/45 focus:outline-none"
        />
        <button
          type="submit"
          aria-label={HOME_COPY.newsletter.submitAriaLabel}
          className="group inline-flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-black transition-colors duration-200 hover:text-[#1A2FFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2FFB]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5"
          >
            <path
              d="M3.5 10h13m0 0-5.25-5.25M16.5 10l-5.25 5.25"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {error ? (
        <p
          id={feedbackId}
          role="alert"
          className="mt-2 text-[13px] font-medium text-[#C81E3A]"
        >
          {error}
        </p>
      ) : null}

      {submitted ? (
        <p
          id={feedbackId}
          role="status"
          aria-live="polite"
          className="mt-2 flex items-center gap-1.5 text-[14px] font-medium text-[#1A2FFB]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
          >
            <path
              d="M3.2 8.4 6.4 11.4 12.8 4.8"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{HOME_COPY.newsletter.successMessage}</span>
        </p>
      ) : null}
    </form>
  );
}
