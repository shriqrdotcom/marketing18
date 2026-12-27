"use client";

import React from "react";

export interface CrosshairPlusProps {
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
}

export function CrosshairPlus({
  size = 12,
  strokeWidth = 1.5,
  color = "#0D0E13",
  className = "",
}: CrosshairPlusProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <line
        x1="6"
        y1="0"
        x2="6"
        y2="12"
        stroke={color}
        strokeWidth={strokeWidth}
        shapeRendering="crispEdges"
      />
      <line
        x1="0"
        y1="6"
        x2="12"
        y2="6"
        stroke={color}
        strokeWidth={strokeWidth}
        shapeRendering="crispEdges"
      />
    </svg>
  );
}
