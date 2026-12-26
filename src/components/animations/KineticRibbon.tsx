"use client";

import React from "react";

const ITEMS = [
  "ESP32-WROOM / S3 / C3",
  "Embedded C & C++",
  "Quadcopter Architecture",
  "Dual INA219 Solar Monitor",
  "Kiro Desktop Robot",
  "I2C · SPI · UART",
  "PCB Design & Prototyping",
  "AI Voice Automation",
  "VLSI & HDL Studies",
  "Sensors & Actuators",
];

export function KineticRibbon() {
  return (
    <div
      aria-label="Engineering focus areas"
      className="relative z-10 w-full overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg)]/48 py-4 backdrop-blur-sm"
    >
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--fg-muted)]">
        {[0, 1].map((dup) => (
          <React.Fragment key={dup}>
            {ITEMS.map((item) => (
              <React.Fragment key={`${dup}-${item}`}>
                <span className="transition-colors hover:text-[var(--fg)]">
                  {item}
                </span>
                <span
                  aria-hidden
                  className="h-1 w-1 rounded-full bg-[var(--accent)]"
                />
              </React.Fragment>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
