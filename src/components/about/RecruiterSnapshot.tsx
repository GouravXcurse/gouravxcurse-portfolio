"use client";

import React from "react";
import { Printer, ShieldCheck } from "lucide-react";
import { profile } from "@/data/profile";
import { getActiveSocialLinks } from "@/data/social";
import { projects } from "@/data/projects";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { soundEngine } from "@/lib/audio";

/**
 * Hiring Manager / Engineering Recruiter "At a Glance" Brief.
 * Contains strictly verified, truthful profile details — zero fabricated stats.
 */
export function RecruiterSnapshot() {
  const printBrief = () => {
    soundEngine.play("click");
    window.print();
  };

  const facts = [
    {
      label: "Track",
      value: "Electronics & Communication Engineering",
      detail: profile.college ?? "Undergraduate Engineering Student",
    },
    {
      label: "Core Hardware",
      value: "ESP32 · ESP32-S3 · ESP32-C3 · Arduino",
      detail: "Sensors, OLED/LCD, INA219, MPU6050, DHT11",
    },
    {
      label: "Languages & Buses",
      value: "C · C++ · Embedded C · Python",
      detail: "UART · I2C · SPI · Wi-Fi · Bluetooth",
    },
    {
      label: "Portfolio Scope",
      value: `${projects.length} Interactive Case Studies`,
      detail: "Interactive simulations and prototypes",
    },
  ];

  return (
    <section
      id="recruiter-brief"
      aria-label="Hiring manager summary"
      className="relative hairline-t bg-[var(--bg)]/60 backdrop-blur-[4px] py-16 md:py-20 px-6 sm:px-10 md:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="hidden print:block">
          <h1>{profile.name}</h1>
          {getActiveSocialLinks().map(link=><p key={link.id}>{link.icon === "mail" ? link.handle : link.url}</p>)}
        </div>
        <FadeUp className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              For recruiters
            </p>
            <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)]">
              Quick profile
            </h2>
            <p className="mt-1.5 text-sm text-[var(--fg-secondary)]">
              {profile.availabilityLabel}
              {profile.timezone ? ` · ${profile.timezone}` : ""}
            </p>
          </div>

          <div className="no-print">
            <button
              type="button"
              onClick={printBrief}
              className="nav-glass-pill gap-2 px-4 py-2 text-xs font-medium text-[var(--fg)] hover:text-[var(--accent)]"
            >
              <Printer className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Save PDF Brief</span>
            </button>
          </div>
        </FadeUp>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((item, idx) => (
            <FadeUp key={item.label} delay={idx * 0.04}>
              <div className="h-full border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent)]/60">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {item.label}
                </p>
                <p className="mt-2 font-display text-base font-semibold text-[var(--fg)] leading-snug">
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {item.detail}
                </p>
              </div>
            </FadeUp>
          ))}
        </div>
        <div className="hidden print:block">
          <h3>Project catalog</h3>
          {projects.map(project=><p key={project.slug}><strong>{project.title}</strong> — {project.tagline}</p>)}
        </div>
      </div>
    </section>
  );
}
