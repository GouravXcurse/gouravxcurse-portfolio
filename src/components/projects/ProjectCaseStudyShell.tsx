"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Box, ExternalLink } from "lucide-react";
import { HardwareMotion } from "./HardwareMotion";
import { moreProjects, getNextProject, type ProjectData } from "@/data/projects";
import { Footer } from "@/components/footer/Footer";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ProjectCaseStudyShellProps {
  project: ProjectData;
  interactiveStage: React.ReactNode;
}

export function ProjectCaseStudyShell({
  project,
  interactiveStage,
}: ProjectCaseStudyShellProps) {
  const archived = moreProjects.some((p) => p.slug === project.slug);
  const next = getNextProject(project.slug);
  const heroRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const coverScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const coverY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Full-Bleed Cinematic Aerospace / Product Hero Cover */}
      <div
        ref={heroRef}
        className="case-cover relative flex min-h-[78svh] w-full flex-col justify-end overflow-hidden bg-[#090909] text-[#F4F2ED]"
      >
        <motion.div
          style={reduced ? undefined : { scale: coverScale, y: coverY }}
          className="case-art pointer-events-none absolute inset-0"
        >
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <HardwareMotion src={project.coverImage}/>
        </motion.div>

        <div className="case-copy relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 sm:px-10 md:px-14 md:pb-16">
          <Link
            href={archived ? "/projects" : "/#projects"}
            className="inline-flex items-center gap-2 text-xs text-[#B8B9BC] transition-colors hover:text-[#F4F2ED]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {archived ? "More Projects" : "Selected projects"}
          </Link>

          <p className="mt-10 font-mono-tech text-xs text-[#B8B9BC]">
            {project.index} · {project.category}
          </p>
          <h1 style={project.slug === "ofdm-simulator" ? {fontSize: "clamp(1.6rem, min(10vw, max(2.4rem, 5.2vw)), 5.2rem)"} : undefined} className="mt-3 max-w-4xl font-display text-[clamp(2.8rem,7vw,6.2rem)] font-semibold leading-[0.96] tracking-[-0.042em] text-[#F4F2ED]">
            {project.title}
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg leading-relaxed text-[#B8B9BC]">
            {project.tagline}
          </p>
          <a href="#simulation" className="case-launch"><Box size={17}/> {project.demoTitle ? "Explore demo" : "Explore 3D model"}</a>
        </div>
      </div>

      {/* Editorial Overview & Specs */}
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 md:px-14">
        <div className="grid grid-cols-1 gap-12 border-b border-[var(--border-subtle)] py-16 md:py-24 lg:grid-cols-12">
          <FadeUp className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-xs text-[var(--fg-muted)]">Status</p>
              <p className="mt-1 text-sm font-medium text-[var(--fg)]">
                {project.status}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--fg-muted)]">{project.simulation ? "Technology stack" : "Focus Areas"}</p>
              <p className="mt-1 text-sm text-[var(--fg-secondary)]">
                {project.tags.join(" · ")}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--fg-muted)]">Simulation Note</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                {project.simulationNotice}
              </p>
            </div>
            {(project.repoUrl || project.docsUrl) && (
              <div className="flex flex-wrap gap-5 pt-2">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    GitHub repository <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.docsUrl && (
                  <a
                    href={project.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    Documentation <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </FadeUp>

          <FadeUp delay={0.08} className="lg:col-span-8 space-y-10">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-medium tracking-[-0.025em] text-[var(--fg)]">
                Overview
              </h2>
              <p className="mt-4 text-base md:text-lg leading-[1.75] text-[var(--fg-secondary)]">
                {project.overview}
              </p>
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-medium tracking-[-0.025em] text-[var(--fg)]">
                Problem Statement
              </h2>
              <p className="mt-4 text-base md:text-lg leading-[1.75] text-[var(--fg-secondary)]">
                {project.problemStatement}
              </p>
            </div>
          </FadeUp>
        </div>

        {project.simulation && (
          <section className="grid items-center gap-10 border-b border-[var(--border-subtle)] py-16 lg:grid-cols-2">
            <FadeUp>
              <h2 className="font-display text-3xl font-semibold tracking-tight">Verified simulation results</h2>
              <ul className="mt-6 divide-y divide-[var(--border-subtle)] text-sm leading-relaxed text-[var(--fg-secondary)]">
                {project.simulation.results.map(result => <li className="py-3" key={result}>{result}</li>)}
              </ul>
              <a href={project.repoUrl + "/" + project.simulation.evidence} target="_blank" rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:underline">
                View simulation data <ExternalLink size={15}/>
              </a>
            </FadeUp>
            <figure>
              <a href={project.simulation.figure} target="_blank" rel="noopener noreferrer" className="block">
                <Image src={project.simulation.figure} width={1600} height={900} sizes="(min-width:1024px) 45vw, 100vw"
                  alt={project.simulation.caption} className="h-auto w-full rounded-xl border border-white/10"/>
                <span className="mt-3 inline-flex items-center gap-2 text-xs text-[var(--accent)]">Open full-size plot <ExternalLink size={13}/></span>
              </a>
              {project.simulation.circuit && (
                <a href={project.simulation.circuit} target="_blank" rel="noopener noreferrer"
                  className="ml-4 inline-flex items-center gap-2 text-xs text-[var(--accent)] hover:underline">
                  View Wokwi circuit <ExternalLink size={13}/>
                </a>
              )}
              <figcaption className="mt-2 text-sm leading-relaxed text-[var(--fg-secondary)]">{project.simulation.caption}</figcaption>
            </figure>
          </section>
        )}

        <section id="simulation" className="py-20 md:py-28 border-b border-[var(--border-subtle)]">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs text-[var(--fg-muted)]">
                {project.demoTitle ? "Interactive walkthrough" : "Interactive 3D Demonstration"}
              </p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-[-0.03em]">
                {project.demoTitle ?? "Explore the Hardware Model"}
              </h2>
            </div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
              {project.demoTitle ? "Project data" : "Browser Simulation"}
            </p>
          </div>
          {interactiveStage}
        </section>

        {/* Architecture & Hardware Specification Table */}
        <div className="grid grid-cols-1 gap-16 py-20 md:py-28 lg:grid-cols-12 border-b border-[var(--border-subtle)]">
          <div className="lg:col-span-6 space-y-10">
            <div>
              <h3 className="font-display text-xl font-medium text-[var(--fg)]">
                {project.demoTitle ? "System design" : "Hardware Architecture"}
              </h3>
              <ul className="mt-5 divide-y divide-[var(--border-subtle)] text-sm text-[var(--fg-secondary)]">
                {project.hardwareArchitecture.map((item) => (
                  <li key={item} className="py-3 leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-xl font-medium text-[var(--fg)]">
                {project.demoTitle ? "Implementation" : "Software Architecture"}
              </h3>
              <ul className="mt-5 divide-y divide-[var(--border-subtle)] text-sm text-[var(--fg-secondary)]">
                {project.softwareArchitecture.map((item) => (
                  <li key={item} className="py-3 leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6">
            <h3 className="font-display text-xl font-medium text-[var(--fg)]">
              Component Specification
            </h3>
            <div className="mt-5 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {project.components.map((c) => (
                <div key={c.name} className="py-4 grid grid-cols-12 gap-4 items-start">
                  <div className="col-span-5">
                    <p className="text-sm font-medium text-[var(--fg)]">{c.name}</p>
                    <p className="mt-0.5 font-mono-tech text-[10px] text-[var(--fg-muted)]">
                      {c.confirmed ? "Confirmed" : "Conceptual"}
                    </p>
                  </div>
                  <div className="col-span-7 text-xs leading-relaxed text-[var(--fg-secondary)]">
                    <p>{c.role}</p>
                    {c.specNote && (
                      <p className="mt-1 text-[var(--fg-muted)]">{c.specNote}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Next Project Full-Width Editorial Link */}
        <Link
          href={next.route}
          className="group flex flex-col justify-between gap-8 py-20 md:py-28 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs text-[var(--fg-muted)]">
              Next Project · {next.index}
            </p>
            <h2 className="mt-3 font-display text-4xl md:text-6xl font-semibold tracking-[-0.04em] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
              {next.title}
            </h2>
          </div>
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)]">
            <ArrowRight className="h-5 w-5" />
          </span>
        </Link>
      </div>

      <Footer />
    </div>
  );
}
