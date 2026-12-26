"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, Github, Instagram, Linkedin, Mail, MessageCircle, SlidersHorizontal } from "lucide-react";
import { profile } from "@/data/profile";
import { featuredProjects as projects } from "@/data/projects";
import { getActiveSocialLinks } from "@/data/social";
import { useTheme } from "@/hooks/useTheme";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { formatTimeInZone } from "@/lib/utils";
import { soundEngine } from "@/lib/audio";

export function Footer() {
  const { activeTheme } = useTheme();
  const setSettingsOpen = usePortfolioStore((s) => s.setSettingsOpen);
  const [timeStr, setTimeStr] = useState("");
  const year = new Date().getFullYear();

  useEffect(() => {
    const update = () => setTimeStr(formatTimeInZone(profile.timezone));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const scrollToTop = () => {
    soundEngine.play("click");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden hairline-t bg-[var(--bg)]/55 backdrop-blur-sm pt-20 pb-10">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 md:px-14">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 pb-16 border-b border-[var(--border-subtle)]">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-semibold text-[var(--fg)]">
              {profile.name}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--fg-muted)]">
              Electronics &amp; Communication Engineering — Embedded Systems, IoT, Robotics &amp; AI Automation.
            </p>
            {timeStr && (
              <p className="mt-5 font-mono-tech text-[11px] text-[var(--fg-muted)]">
                {profile.timezone} · <span className="text-[var(--fg-secondary)]">{timeStr}</span>
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {getActiveSocialLinks().map((s) => {
                const icon =
                  s.icon === "mail" ? (
                    <Mail className="h-4 w-4" />
                  ) : s.icon === "github" ? (
                    <Github className="h-4 w-4" />
                  ) : s.icon === "linkedin" ? (
                    <Linkedin className="h-4 w-4" />
                  ) : (
                    <Instagram className="h-4 w-4" />
                  );
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    target={s.icon === "mail" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="anime-btn flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {icon}
                  </a>
                );
              })}
              <Link
                href="/#contact"
                aria-label="Contact Gourav"
                title="Contact Gourav"
                className="anime-btn flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
              >
                <MessageCircle className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs text-[var(--fg-muted)]">Selected Work</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--fg-secondary)]">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={p.route} className="hover:text-[var(--fg)] transition-colors">
                    {p.shortTitle}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/projects" className="hover:text-[var(--fg)]">More Projects</Link>
              </li>
              <li>
                <Link href="/lab" className="hover:text-[var(--fg)] transition-colors">
                  Virtual Lab
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-[var(--fg-muted)]">Appearance</p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setSettingsOpen(true);
                }}
                className="nav-glass-pill mt-4 gap-2 px-4 py-2 text-xs font-medium text-[var(--fg)] hover:text-[var(--accent)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{activeTheme.name} · Change Theme</span>
              </button>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex self-start items-center gap-2 text-xs text-[var(--fg-secondary)] hover:text-[var(--fg)] transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Monumental Editorial Wordmark */}
        <div className="mt-14 overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-12 whitespace-nowrap font-display text-[clamp(3.2rem,10vw,9.5rem)] font-bold leading-[0.88] tracking-[-0.045em] text-[var(--fg)]/[0.07] select-none">
            <span>{profile.name}</span>
            <span>—</span>
            <span>Embedded Systems</span>
            <span>—</span>
            <span>{profile.name}</span>
            <span>—</span>
            <span>Embedded Systems</span>
            <span>—</span>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[var(--fg-muted)]">
          <span>© {year} {profile.name}</span>
          <span>Portfolio Edition 4.0</span>
        </div>
      </div>
    </footer>
  );
}
