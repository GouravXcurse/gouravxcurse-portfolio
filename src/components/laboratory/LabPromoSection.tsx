"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { soundEngine } from "@/lib/audio";

export function LabPromoSection() {
  return (
    <section id="lab-preview" className="relative hairline-t bg-[var(--bg)]/48 backdrop-blur-[2px] py-24 md:py-32 px-6 sm:px-10 md:px-14">
      <div className="mx-auto max-w-[1440px]">
        <FadeUp className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.06em] text-[var(--fg-muted)]">
              02 / Virtual lab
            </p>
            <h2 className="mt-4 font-display text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--fg)]">
              Inside the lab
            </h2>
            <p className="mt-4 text-sm md:text-base leading-relaxed text-[var(--fg-secondary)]">
              Rotate the prototypes, inspect signals on the oscilloscope and try the interactive terminal.
            </p>
          </div>
          <Link
            href="/lab"
            onClick={() => soundEngine.play("transition")}
            className="group inline-flex self-start lg:self-auto items-center gap-3 text-sm font-medium text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <span>Enter Lab</span>
          </Link>
        </FadeUp>
      </div>
    </section>
  );
}
