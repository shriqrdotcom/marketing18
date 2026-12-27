"use client";

import React from "react";
import { CrosshairPlus } from "@/components/atoms/CrosshairPlus";

export interface CrosshairGridRowProps {
  count?: number;
  className?: string;
  markerClassName?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
  position?: "top" | "bottom";
}

export function CrosshairGridRow({
  count = 5,
  className = "",
  markerClassName = "",
  size = 14,
  strokeWidth = 1.75,
  color = "#000000",
  position,
}: CrosshairGridRowProps) {
  return (
    <div
      data-crosshair-row={position}
      aria-hidden="true"
      className={`flex w-full items-center justify-between ${className}`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <CrosshairPlus
          key={idx}
          size={size}
          strokeWidth={strokeWidth}
          color={color}
          className={`will-change-transform ${markerClassName}`}
        />
      ))}
    </div>
  );
}
