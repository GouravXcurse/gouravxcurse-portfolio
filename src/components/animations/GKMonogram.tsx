"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface GKMonogramProps {
  className?: string;
  animated?: boolean;
}

export function GKMonogram({ className, animated = false }: GKMonogramProps) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-7 w-auto", className)}
      aria-label="Gourav Koshti Monogram"
    >
      {/* Subtle IC pad pins */}
      <line x1="6" y1="6" x2="10" y2="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
      <line x1="54" y1="34" x2="58" y2="34" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />

      {/* G geometry */}
      <path
        d="M27 10H14C10.6863 10 8 12.6863 8 16V24C8 27.3137 10.6863 30 14 30H24C27.3137 30 30 27.3137 30 24V20H20"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="square"
        strokeLinejoin="miter"
        className={animated ? "animate-circuit-dash" : undefined}
        style={animated ? { strokeDasharray: "120" } : undefined}
      />

      {/* K geometry */}
      <path
        d="M38 10V30"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="square"
      />
      <path
        d="M54 10L41 20L54 30"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Corner node dot */}
      <circle cx="20" cy="20" r="2.2" fill="var(--accent)" />
    </svg>
  );
}
