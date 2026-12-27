"use client";

import React from "react";

export interface BlueLineTextProps {
  children: React.ReactNode;
  active?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function BlueLineText({
  children,
  active = false,
  href,
  onClick,
  className = "",
}: BlueLineTextProps) {
  const baseClass = `blue-line-sweep transition-colors duration-300 hover:text-[#1D3EFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D3EFF] ${
    active ? "text-[#1D3EFF]" : ""
  } ${className}`;

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        data-active={active ? "true" : "false"}
        className={baseClass}
      >
        {children}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-active={active ? "true" : "false"}
        className={`cursor-pointer bg-transparent p-0 text-inherit ${baseClass}`}
      >
        {children}
      </button>
    );
  }

  return (
    <span data-active={active ? "true" : "false"} className={baseClass}>
      {children}
    </span>
  );
}
