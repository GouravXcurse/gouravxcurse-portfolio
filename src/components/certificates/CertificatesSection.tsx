"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Award, ExternalLink, X } from "lucide-react";
import { certificates, type CertificateItem } from "@/data/certificates";
import { SectionLabel, TiltCard } from "@/components/animations/MotionPrimitives";

/**
 * Renders only authentic user-provided credentials from src/data/certificates.ts.
 * Automatically returns null when empty so no fabricated certificates appear.
 */
export function CertificatesSection() {
  const [selected, setSelected] = useState<CertificateItem | null>(null);
  const [filter, setFilter] = useState<string>("All");

  if (certificates.length === 0) return null;

  const categories = [
    "All",
    ...Array.from(new Set(certificates.map((c) => c.category))),
  ];
  const visible =
    filter === "All"
      ? certificates
      : certificates.filter((c) => c.category === filter);

  return (
    <section
      id="certificates"
      className="relative py-24 md:py-32 px-5 sm:px-8 border-t border-[var(--border-subtle)]"
    >
      <div className="mx-auto max-w-7xl">
        <SectionLabel index="06" label="Certifications & Credentials" />
        <h2 className="mt-5 text-section text-[var(--fg)]">
          Verified <span className="text-[var(--accent)]">Credentials</span>
        </h2>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((cert) => (
            <TiltCard
              key={cert.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/80 p-6 cursor-pointer"
            >
              <button
                type="button"
                onClick={() => setSelected(cert)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between">
                  <Award className="h-5 w-5 text-[var(--accent)]" />
                  <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">
                    {cert.issueDate}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">
                  {cert.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--fg-secondary)]">
                  {cert.issuer}
                </p>
              </button>
            </TiltCard>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase text-[var(--accent)]">
                    {selected.category}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">
                    {selected.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--fg-secondary)]">
                    {selected.issuer} · {selected.issueDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close certificate preview"
                  className="rounded-full border border-[var(--border-subtle)] p-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {selected.summary && (
                <p className="mt-4 text-sm text-[var(--fg-secondary)]">
                  {selected.summary}
                </p>
              )}
              {selected.verifyUrl && (
                <a
                  href={selected.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Verify credential <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
