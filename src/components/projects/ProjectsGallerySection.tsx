"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { featuredProjects as projects, moreProjects, type ProjectData } from "@/data/projects";
import { usePortfolioStore, type GalleryMode } from "@/store/usePortfolioStore";
import { InteractiveMediaFrame } from "@/components/animations/InteractiveMediaFrame";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { soundEngine } from "@/lib/audio";

function ProjectCard({
  project,
  index,
}: {
  project: ProjectData;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });


  return (
    <motion.article
      ref={ref}
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.72, delay: reduced ? 0 : index % 2 * .08, ease: [0.22, 1, 0.36, 1] }}
      className="build-card group"
    >
      {/* Interactive 3D Mouse-Moving Project Stage */}
      <Link
        href={project.route}
        onClick={() => soundEngine.play("transition")}
        onMouseEnter={() => setCursor("project", "VIEW", project.accent)}
        onMouseLeave={() => setCursor("default")}
        className="block"
      >
        <InteractiveMediaFrame
          src={project.simulation?.thumbnail ?? project.coverImage}
          imageClassName={project.simulation ? "object-contain p-[12%]" : undefined}
          alt={project.title}
          aspectClass="aspect-[16/10]"
          sizes="(min-width: 1024px) 58vw, 100vw"
          maxTilt={10}
          panRange={22}
          scrollYProgress={scrollYProgress}
          accent={project.accent}
          overlay={
            <div className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
                  {project.index} · {project.simulation ? "Simulation-based" : project.category}
                </span>
              </div>
              <div className="flex items-end justify-end">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white backdrop-blur-md opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                  Explore <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          }
        />
      </Link>

      {/* Clean Editorial Narrative */}
      <div
        className="flex flex-col"
      >
        <div className="flex items-center justify-between text-xs text-[var(--fg-muted)] border-b border-[var(--border-subtle)] pb-4">
          <span className="font-mono-tech">{project.index}</span>
          <span>{project.category}</span>
        </div>

        <h3 className="mt-4 font-display text-2xl sm:text-3xl md:text-4xl font-semibold tracking-[-0.035em] leading-[1.04] text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)]">
          <Link href={project.route}>{project.title}</Link>
        </h3>

        <p className="mt-5 text-sm md:text-base leading-[1.7] text-[var(--fg-secondary)] max-w-md">
          {project.tagline}
        </p>

        <p className="mt-5 text-xs text-[var(--fg-muted)]">
          {(project.simulation ? project.tags : project.tags.slice(0, 3)).join(" · ")}
        </p>

        <div className="mt-8">
          <Link
            href={project.route}
            onClick={() => soundEngine.play("transition")}
            onMouseEnter={() => setCursor("project", "VIEW", project.accent)}
            onMouseLeave={() => setCursor("default")}
            className="btn-kinetic group inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--fg)] backdrop-blur-md hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <span>View Case Study</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

/** True Scroll-Driven Perspective Spatial Corridor (Z-depth motion) */
function SpatialScrollCorridor() {
  const trackRef = useRef<HTMLDivElement>(null);
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  return (
    <div
      ref={trackRef}
      className="relative h-[320vh] mt-10"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden [perspective:1200px]">
        {projects.map((project, idx) => {
          const total = projects.length;
          const start = idx / total;
          const peak = (idx + 0.5) / total;
          const end = (idx + 1) / total;

          return (
            <CorridorPanel
              key={project.slug}
              project={project}
              progress={scrollYProgress}
              start={start}
              peak={peak}
              end={end}
              setCursor={setCursor}
            />
          );
        })}

        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--fg-muted)]">
          Scroll to travel through projects
        </div>
      </div>
    </div>
  );
}

function CorridorPanel({
  project,
  progress,
  start,
  peak,
  end,
  setCursor,
}: {
  project: ProjectData;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  start: number;
  peak: number;
  end: number;
  setCursor: ReturnType<typeof usePortfolioStore.getState>["setCursor"];
}) {
  // Guarantee strictly increasing offsets within [0, 1] for Web Animations API
  const isFirst = start <= 0.001;
  const isLast = end >= 0.999;

  const s0 = Math.max(0, start);
  const s1 = s0 + (peak - s0) * 0.4;
  const s2 = peak;
  const s3 = peak + (end - peak) * 0.6;
  const s4 = Math.min(1, end);

  const z = useTransform(
    progress,
    [s0, s2, s4],
    [isFirst ? 0 : -460, 0, isLast ? 0 : 440]
  );
  const opacity = useTransform(
    progress,
    [s0, s1, s2, s3, s4],
    [isFirst ? 1 : 0, isFirst ? 1 : 0.92, 1, isLast ? 1 : 0.85, isLast ? 1 : 0]
  );
  const scale = useTransform(
    progress,
    [s0, s2, s4],
    [isFirst ? 1 : 0.82, 1, isLast ? 1 : 1.16]
  );
  const y = useTransform(
    progress,
    [s0, s2, s4],
    [isFirst ? 0 : 40, 0, isLast ? 0 : -24]
  );
  const visibility = useTransform(opacity, value => value > 0.01 ? "visible" as const : "hidden" as const);

  return (
    <motion.div
      style={{ z, opacity, scale, y, visibility }}
      className="absolute inset-x-4 sm:inset-x-10 md:inset-x-16 mx-auto max-w-5xl will-change-transform"
    >
      <Link
        href={project.route}
        onMouseEnter={() => setCursor("project", "OPEN", project.accent)}
        onMouseLeave={() => setCursor("default")}
        className="group block"
      >
        <InteractiveMediaFrame
          src={project.simulation?.thumbnail ?? project.coverImage}
          imageClassName={project.simulation ? "object-contain p-[12%]" : undefined}
          alt={project.title}
          aspectClass="aspect-[16/9]"
          sizes="(min-width: 1024px) 80vw, 100vw"
          maxTilt={7}
          panRange={22}
          accent={project.accent}
          overlay={
            <div className="flex h-full items-end justify-between gap-4 p-6 md:p-10">
              <div>
                <p className="font-mono-tech text-[10px] text-[#B8B9BC]">
                  {project.index} · {project.simulation ? "Simulation-based" : project.category}
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.035em] text-[#F4F2ED]">
                  {project.title}
                </h3>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/40 text-[#F4F2ED] backdrop-blur-md transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)]">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
          }
        />
      </Link>
    </motion.div>
  );
}

/** Dennis Snellenberg-inspired spring-tracked hover-preview editorial index */
function IndexGallery() {
  const [hovered, setHovered] = useState<ProjectData | null>(null);
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const lastX = useRef(0);
  const tilt = useMotionValue(0);

  const springX = useSpring(cursorX, { stiffness: 170, damping: 20, mass: 0.4 });
  const springY = useSpring(cursorY, { stiffness: 170, damping: 20, mass: 0.4 });
  const smoothTilt = useSpring(tilt, { stiffness: 150, damping: 18 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const vx = Math.max(-18, Math.min(18, (e.clientX - lastX.current) * 0.45));
    lastX.current = e.clientX;
    cursorX.set(e.clientX + 28);
    cursorY.set(e.clientY - 110);
    tilt.set(vx);
  };

  return (
    <div
      className="relative mt-12 border-t border-[var(--border-subtle)]"
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setHovered(null);
        tilt.set(0);
        setCursor("default");
      }}
    >
      {projects.map((p) => (
        <Link
          key={p.slug}
          href={p.route}
          onMouseEnter={() => {
            setHovered(p);
            setCursor("project", "VIEW", p.accent);
          }}
          onMouseLeave={() => setCursor("default")}
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] py-9 md:py-12 transition-opacity hover:opacity-100"
        >
          <div className="flex items-baseline gap-6 md:gap-10">
            <span className="font-mono-tech text-xs text-[var(--fg-muted)]">
              {p.index}
            </span>
            <h3 className="font-display text-3xl sm:text-5xl md:text-6xl font-medium tracking-[-0.035em] text-[var(--fg)] transition-transform duration-300 group-hover:translate-x-3 group-hover:text-[var(--accent)]">
              {p.title}
            </h3>
          </div>
          <div className="flex items-center gap-6 pl-10 sm:pl-0">
            <span className="text-xs md:text-sm text-[var(--fg-muted)]">
              {p.category}
            </span>
            <ArrowUpRight className="h-5 w-5 text-[var(--fg-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
          </div>
        </Link>
      ))}

      {/* Spring-Tracked Velocity-Tilted Studio Photograph Preview (desktop only) */}
      {hovered && (
        <motion.div
          aria-hidden
          style={{
            x: springX,
            y: springY,
            rotate: smoothTilt,
          }}
          className="pointer-events-none fixed top-0 left-0 z-40 hidden lg:block w-[370px] aspect-[16/10] overflow-hidden rounded-xl border border-white/25 bg-[#111] shadow-[0_28px_70px_-18px_rgba(0,0,0,0.8)] will-change-transform"
        >
          <Image
            src={hovered.simulation?.thumbnail ?? hovered.coverImage}
            alt=""
            fill
            sizes="370px"
            className="object-cover scale-105"
          />
        </motion.div>
      )}
    </div>
  );
}

export function MoreProjectsGrid() {
  return <div className="build-grid mt-12">
    {moreProjects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}
  </div>;
}

export function ProjectsGallerySection() {
  const galleryMode = usePortfolioStore((s) => s.galleryMode);
  const setGalleryMode = usePortfolioStore((s) => s.setGalleryMode);

  const modes: { id: GalleryMode; label: string }[] = [
    { id: "grid", label: "Cards" },
    { id: "tunnel", label: "Spatial Scroll" },
    { id: "horizontal", label: "Index" },
  ];

  return (
    <section
      id="projects"
      className="relative hairline-t bg-[var(--bg)]/45 backdrop-blur-[2px] py-28 md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 md:px-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <FadeUp>
            <p className="text-xs tracking-[0.06em] text-[var(--fg-muted)]">
              01 / Projects
            </p>
            <h2 className="mt-5 text-section text-[var(--fg)]">
              Selected projects
            </h2>
          </FadeUp>

          {/* Restrained Underline Mode Switch */}
          <div
            role="tablist"
            aria-label="Project gallery view"
            className="flex items-center gap-6 border-b border-[var(--border-subtle)] self-start md:self-end"
          >
            {modes.map((m) => {
              const active = galleryMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGalleryMode(m.id)}
                  className={cn(
                    "relative pb-2.5 text-xs font-medium transition-colors",
                    active
                      ? "text-[var(--fg)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg-secondary)]"
                  )}
                >
                  {m.label}
                  {active && (
                    <motion.span
                      layoutId="work-mode-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute bottom-[-1px] left-0 right-0 h-px bg-[var(--accent)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Default Editorial Spreads */}
        {galleryMode === "grid" && (
          <div className="build-grid mt-12">
            {projects.map((proj, idx) => (
              <ProjectCard key={proj.slug} project={proj} index={idx} />
            ))}
          </div>
        )}

        {/* Index Hover-Preview List */}
        {galleryMode === "horizontal" && <IndexGallery />}
      </div>

      {/* Spatial Z-Depth Scroll Corridor (Full Width) */}
      {galleryMode === "tunnel" && <SpatialScrollCorridor />}
      <div className="mt-16 flex justify-center"><Link className="case-launch" href="/projects">More Projects <ArrowUpRight size={18} /></Link></div>
    </section>
  );
}
