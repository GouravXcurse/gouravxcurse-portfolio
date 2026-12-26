"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollProgress } from "@/hooks/useScrollProgress";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
}

export function FadeUp({
  children,
  className,
  delay = 0,
  duration = 0.72,
  y = 28,
}: FadeProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: reduced ? 0 : duration, delay: reduced ? 0 : delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function BlurReveal({
  children,
  className,
  delay = 0,
  duration = 0.75,
}: Omit<FadeProps, "y">) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, filter: "blur(10px)", y: 14 }}
      whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: reduced ? 0 : duration, delay: reduced ? 0 : delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ClipPathReveal({
  children,
  className,
  delay = 0,
  duration = 0.85,
}: Omit<FadeProps, "y">) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={
        reduced
          ? { opacity: 1 }
          : { clipPath: "inset(0 0 100% 0)", opacity: 0.4 }
      }
      whileInView={{ clipPath: "inset(0 0 0% 0)", opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: reduced ? 0 : duration, delay: reduced ? 0 : delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SplitTextProps {
  text: string;
  className?: string;
  charClassName?: string;
  delay?: number;
  stagger?: number;
  mode?: "char" | "word";
  immediate?: boolean;
}

export function SplitTextReveal({
  text,
  className,
  charClassName,
  delay = 0,
  stagger = 0.025,
  mode = "char",
  immediate = false,
}: SplitTextProps) {
  const reduced = useReducedMotion();
  const units = mode === "word" ? text.split(" ") : Array.from(text);

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={cn("inline-flex flex-wrap", className)} aria-label={text}>
      {units.map((unit, idx) => (
        <span
          key={`${unit}-${idx}`}
          className="inline-block overflow-hidden"
          aria-hidden="true"
        >
          <motion.span
            className={cn("inline-block will-change-transform", charClassName)}
            initial={{ y: "105%", opacity: 0 }}
            {...(immediate
              ? { animate: { y: "0%", opacity: 1 } }
              : {
                  whileInView: { y: "0%", opacity: 1 },
                  viewport: { once: true, amount: "some" },
                })}
            transition={{
              duration: 0.72,
              delay: delay + idx * stagger,
              ease: EASE_OUT_EXPO,
            }}
          >
            {unit === " " ? "\u00A0" : unit}
            {mode === "word" && idx < units.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  spotlight?: boolean;
  accent?: string;
}

export function TiltCard({
  children,
  className,
  maxTilt = 6,
  spotlight = true,
  accent,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setState({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      hover: true,
    });
  };

  const onLeave = () => {
    setState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn("relative overflow-hidden", className)}
      style={{
        transform: `perspective(1000px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`,
        transition: state.hover
          ? "transform 0.12s ease-out"
          : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
        transformStyle: "preserve-3d",
      }}
    >
      {spotlight && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: state.hover ? 1 : 0,
            background: `radial-gradient(360px circle at ${state.gx}% ${state.gy}%, color-mix(in srgb, ${accent ?? "var(--accent)"} 18%, transparent), transparent 65%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

export function SpotlightCard({
  children,
  className,
  accent,
}: {
  children: React.ReactNode;
  className?: string;
  accent?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={cn("relative overflow-hidden", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, color-mix(in srgb, ${accent ?? "var(--accent)"} 15%, transparent), transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function ScrollProgressBar({ className }: { className?: string }) {
  const { progress } = useScrollProgress();
  return (
    <div
      aria-hidden
      className={cn(
        "fixed top-0 left-0 right-0 z-[70] h-[2px] pointer-events-none bg-transparent",
        className
      )}
    >
      <div
        className="h-full origin-left bg-[var(--accent)] transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
  className,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduced]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {reduced ? value : display}
      {suffix}
    </span>
  );
}

export function SectionLabel({
  index,
  label,
  className,
}: {
  index: string;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--fg-secondary)]",
        className
      )}
    >
      <span className="inline-flex h-5 items-center rounded-sm border border-[var(--border-strong)] px-1.5 text-[10px] text-[var(--accent)]">
        {index}
      </span>
      <span className="h-px w-8 bg-[var(--border-strong)]" />
      <span>{label}</span>
    </div>
  );
}
