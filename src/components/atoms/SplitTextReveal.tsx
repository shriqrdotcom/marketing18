"use client";

import React from "react";

export interface SplitTextRevealProps {
  lines: ReadonlyArray<React.ReactNode>;
  revealed?: boolean;
  as?: "h1" | "h2" | "p" | "div";
  className?: string;
  lineClassName?: string;
  staggerMs?: number;
}

export function SplitTextReveal({
  lines,
  revealed = false,
  as = "h1",
  className = "",
  lineClassName = "",
  staggerMs = 95,
}: SplitTextRevealProps) {
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, index) => (
        <span
          key={index}
          className="block overflow-hidden pb-[0.06em]"
          data-split-line-wrapper=""
        >
          <span
            data-split-line=""
            className={`block will-change-transform ${lineClassName}`}
            style={{
              transform: revealed
                ? "translate3d(0, 0%, 0)"
                : "translate3d(0, 110%, 0)",
              transitionProperty: "transform",
              transitionDuration: "950ms",
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
              transitionDelay: `${index * staggerMs}ms`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
