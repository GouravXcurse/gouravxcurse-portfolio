"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { HardwareMotion } from "@/components/projects/HardwareMotion";
import { cn } from "@/lib/utils";

interface InteractiveMediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  sizes?: string;
  priority?: boolean;
  /** Maximum 3D perspective tilt in degrees */
  maxTilt?: number;
  /** Maximum mouse-follow image translation in pixels */
  panRange?: number;
  /** Optional scrollYProgress for vertical parallax travel */
  scrollYProgress?: MotionValue<number>;
  className?: string;
  imageClassName?: string;
  hardwareMotion?: boolean;
  /** Optional floating HUD overlay lifted in 3D depth */
  overlay?: React.ReactNode;
  accent?: string;
}

/**
 * Reusable GPU-accelerated 3D interactive image stage.
 * Moves the photograph smoothly with the pointer (pan + perspective tilt +
 * cursor-tracked specular spotlight + optional floating Z-depth overlay)
 * with zero React re-renders during pointer movement.
 */
export function InteractiveMediaFrame({
  src,
  alt,
  aspectClass = "aspect-[16/10]",
  sizes = "(min-width: 1024px) 58vw, 100vw",
  priority = false,
  maxTilt = 9,
  panRange = 24,
  scrollYProgress,
  className,
  imageClassName,
  hardwareMotion,
  overlay,
  accent,
}: InteractiveMediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  // Raw normalized cursor coordinates (-0.5 .. 0.5)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useMotionValue(50);
  const sy = useMotionValue(50);

  const springCfg = { stiffness: 190, damping: 22, mass: 0.45 };
  const smx = useSpring(mx, springCfg);
  const smy = useSpring(my, springCfg);
  const ssx = useSpring(sx, { stiffness: 220, damping: 26 });
  const ssy = useSpring(sy, { stiffness: 220, damping: 26 });

  const rotateX = useTransform(smy, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smx, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const panX = useTransform(smx, [-0.5, 0.5], [panRange, -panRange]);
  const panY = useTransform(smy, [-0.5, 0.5], [panRange, -panRange]);
  const hudX = useTransform(smx, [-0.5, 0.5], [-8, 8]);
  const hudY = useTransform(smy, [-0.5, 0.5], [-6, 6]);

  // Fallback constant motion value if scrollYProgress is not passed
  const idleScroll = useMotionValue(0.5);
  const scrollY = useTransform(
    scrollYProgress ?? idleScroll,
    [0, 1],
    scrollYProgress ? ["-4%", "4%"] : ["0%", "0%"]
  );

  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${ssx}% ${ssy}%, color-mix(in srgb, ${accent ?? "var(--accent)"} 30%, rgba(255,255,255,0.22)), transparent 68%)`;
  const rimGlow = useMotionTemplate`radial-gradient(280px circle at ${ssx}% ${ssy}%, color-mix(in srgb, ${accent ?? "var(--accent)"} 70%, rgba(255,255,255,0.35)), transparent 65%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === "touch") return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mx.set(nx - 0.5);
    my.set(ny - 0.5);
    sx.set(nx * 100);
    sy.set(ny * 100);
  };

  const handleEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") setHovered(true);
  };

  const handleLeave = () => {
    setHovered(false);
    mx.set(0);
    my.set(0);
    sx.set(50);
    sy.set(50);
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      className={cn("relative [perspective:1100px]", className)}
    >
      <motion.div
        style={
          reduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className={cn(
          "project-image-sheen relative w-full overflow-hidden rounded-2xl border border-[var(--border-strong)]/65 bg-[#0b0e16] shadow-[0_28px_72px_-24px_rgba(0,0,0,0.72)] transition-[border-color,box-shadow] duration-500 will-change-transform",
          hovered &&
            "border-[var(--accent)]/75 shadow-[0_36px_90px_-20px_color-mix(in_srgb,var(--accent)_38%,rgba(0,0,0,0.8))]",
          aspectClass
        )}
      >
        {/* Cursor-tracked outer border illumination */}
        <motion.div
          aria-hidden
          style={{ background: rimGlow, opacity: hovered && !reduced ? 0.22 : 0 }}
          className="pointer-events-none absolute -inset-px z-10 rounded-2xl transition-opacity duration-300 mix-blend-screen"
        />

        {/* Moving Photo Layer (scroll parallax + mouse pan + hover zoom) */}
        <motion.div
          style={
            reduced
              ? undefined
              : {
                  x: panX,
                  y: panY,
                }
          }
          animate={
            reduced
              ? undefined
              : { scale: hovered ? 1.24 : 1.18 }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full will-change-transform"
        >
          <motion.div
            style={reduced ? undefined : { y: scrollY }}
            className="relative h-full w-full"
          >
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              sizes={sizes}
              className={cn("object-cover select-none", imageClassName)}
              draggable={false}
            />
            {hardwareMotion && <HardwareMotion src={src} />}
          </motion.div>
        </motion.div>

        {/* Cursor-following glossy radial spotlight */}
        <motion.div
          aria-hidden
          style={{ background: spotlight, opacity: hovered && !reduced ? 0.85 : 0 }}
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 mix-blend-screen"
        />

        {/* Contrast vignette for crisp overlaid badges */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-t from-black/60 via-black/10 to-black/10 transition-opacity duration-500"
        />

        {/* Floating Depth HUD Overlay */}
        {overlay && (
          <motion.div
            style={reduced ? undefined : { x: hudX, y: hudY }}
            className="pointer-events-none absolute inset-0 z-20"
          >
            {overlay}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
