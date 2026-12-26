"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { journeyEntries } from "@/data/education";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { soundEngine } from "@/lib/audio";

export function JourneySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [expandedId, setExpandedId] = useState<string>(journeyEntries[0]?.id ?? "");

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 50%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (journeyEntries.length === 0) return null;

  return (
    <section
      id="journey"
      className="relative hairline-t bg-[var(--bg)]/48 backdrop-blur-[2px] py-28 md:py-36 px-6 sm:px-10 md:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <FadeUp>
              <p className="text-xs tracking-[0.06em] text-[var(--fg-muted)]">
                05 / Education
              </p>
              <h2 className="mt-5 text-section text-[var(--fg)]">
                My journey
              </h2>
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-[var(--fg-secondary)]">
                What I study and how I put it to work.
              </p>
            </FadeUp>
          </div>

          <div ref={containerRef} className="relative pl-8 lg:col-span-8">
            <div
              aria-hidden
              className="absolute top-0 bottom-0 left-0 w-px bg-[var(--border-subtle)]"
            />
            <motion.div
              aria-hidden
              style={{ scaleY: lineScale }}
              className="absolute top-0 bottom-0 left-0 w-px origin-top bg-[var(--accent)]"
            />

            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {journeyEntries.map((entry) => {
                const isOpen = expandedId === entry.id;
                return (
                  <div key={entry.id} className="py-7 md:py-9">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play("click");
                        setExpandedId(isOpen ? "" : entry.id);
                      }}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-6 text-left group"
                    >
                      <div>
                        <div className="flex items-center gap-4 text-xs text-[var(--fg-muted)]">
                          <span className="font-mono-tech">{entry.phase}</span>
                          <span>{entry.period}</span>
                        </div>
                        <h3 className="mt-3 font-display text-xl sm:text-2xl md:text-3xl font-medium tracking-[-0.025em] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
                          {entry.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[var(--fg-secondary)]">
                          {entry.subtitle}
                        </p>
                      </div>
                      <span className="mt-2 shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--fg)]">
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:.36,ease:[.2,.8,.2,1]}} className="max-w-2xl overflow-hidden">
                        <div className="h-6"/>
                        <p className="text-sm md:text-base leading-relaxed text-[var(--fg-secondary)]">
                          {entry.description}
                        </p>
                        <ul className="mt-5 space-y-2 text-xs text-[var(--fg-muted)]">
                          {entry.highlights.map((h) => (
                            <li key={h}>— {h}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
