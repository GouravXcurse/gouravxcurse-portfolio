"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { soundEngine } from "@/lib/audio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export type ButtonVariant =
  | "magnetic"
  | "liquid"
  | "shimmer"
  | "metallic"
  | "border-beam"
  | "spotlight"
  | "glass"
  | "arrow"
  | "circular"
  | "underline"
  | "ripple"
  | "text-swap";

export type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  accent?: string;
  icon?: React.ReactNode;
  showArrow?: boolean;
  loading?: boolean;
  success?: boolean;
  disabled?: boolean;
  magneticStrength?: number;
  cursorLabel?: string;
  ariaLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}

type ButtonAsLink = BaseProps & {
  href: string;
  external?: boolean;
  download?: boolean | string;
  type?: never;
};

type ButtonAsButton = BaseProps & {
  href?: undefined;
  external?: undefined;
  download?: undefined;
  type?: "button" | "submit" | "reset";
};

export type AnimatedButtonProps = ButtonAsLink | ButtonAsButton;

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs gap-2",
  md: "h-11 px-6 text-sm gap-2.5",
  lg: "h-14 px-8 text-sm md:text-base gap-3",
};

export function AnimatedButton(props: AnimatedButtonProps) {
  const {
    children,
    variant = "magnetic",
    size = "md",
    className,
    accent,
    icon,
    showArrow = false,
    loading = false,
    success = false,
    disabled = false,
    magneticStrength = 6,
    cursorLabel = "",
    ariaLabel,
    onClick,
  } = props;

  const ref = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;

    if (
      variant === "magnetic" ||
      variant === "metallic" ||
      variant === "circular" ||
      variant === "liquid"
    ) {
      const dx = (rx - 0.5) * 2 * magneticStrength;
      const dy = (ry - 0.5) * 2 * magneticStrength;
      setOffset({ x: dx, y: dy });
    }
    setSpot({ x: rx * 100, y: ry * 100, active: true });
  };

  const handleMouseEnter = () => {
    if (disabled) return;
    soundEngine.play("hover");
    setCursor("button", cursorLabel, accent ?? null);
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
    setSpot((s) => ({ ...s, active: false }));
    setCursor("default", "", null);
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled || loading) {
      e.preventDefault();
      return;
    }
    soundEngine.play("click");

    if (ref.current && !reducedMotion) {
      const rect = ref.current.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setRipples((prev) => [
        ...prev.slice(-2),
        { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    }

    onClick?.(e);
  };

  const variantClasses: Record<ButtonVariant, string> = {
    magnetic:
      "bg-[var(--accent)] text-[var(--accent-fg)] border border-transparent hover:brightness-110 shadow-[0_10px_30px_-10px_color-mix(in_srgb,var(--accent)_45%,transparent)]",
    liquid:
      "bg-transparent text-[var(--fg)] border border-[var(--border-strong)] hover:text-[var(--accent-fg)] hover:border-[var(--accent)]",
    shimmer:
      "bg-[var(--surface)] text-[var(--fg)] border border-[var(--border-strong)] hover:border-[var(--accent)]",
    metallic:
      "bg-[linear-gradient(135deg,var(--surface-elevated)_0%,var(--surface)_50%,var(--bg-secondary)_100%)] text-[var(--fg)] border border-[var(--border-strong)] hover:border-[var(--accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]",
    "border-beam":
      "bg-[var(--bg-secondary)] text-[var(--fg)] border border-[var(--border-subtle)] hover:border-[var(--accent)]",
    spotlight:
      "bg-[var(--surface)] text-[var(--fg)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
    glass:
      "glass-panel text-[var(--fg)] hover:border-[var(--accent)]",
    arrow:
      "bg-transparent text-[var(--fg)] border border-[var(--border-subtle)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]",
    circular:
      "rounded-full p-0 aspect-square bg-[var(--surface)] text-[var(--fg)] border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)]",
    underline:
      "h-auto px-0 py-1 bg-transparent text-[var(--fg)] border-0 rounded-none",
    ripple:
      "bg-[var(--surface)] text-[var(--fg)] border border-[var(--border-strong)] hover:border-[var(--accent)]",
    "text-swap":
      "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-subtle)] hover:border-[var(--accent)]",
  };

  const baseClass = cn(
    "group relative inline-flex items-center justify-center font-medium tracking-[-0.01em] select-none overflow-hidden rounded-full transition-[color,border-color,background-color,box-shadow,filter] duration-300 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none",
    variant === "circular" ? "w-11 h-11" : sizeClasses[size],
    variantClasses[variant],
    className
  );

  const innerContent = (
    <>
      {/* Liquid directional fill */}
      {variant === "liquid" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-0 origin-bottom scale-y-0 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
          style={{ backgroundColor: accent ?? "var(--accent)" }}
        />
      )}

      {/* Shimmer sweep */}
      {(variant === "shimmer" || variant === "magnetic") && !reducedMotion && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:animate-[shimmer-sweep_0.9s_ease_forwards]"
        />
      )}

      {/* Border beam */}
      {variant === "border-beam" && !reducedMotion && (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-[120%] opacity-0 transition-opacity duration-300 group-hover:opacity-100 animate-[border-spin_3s_linear_infinite]"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${accent ?? "var(--accent)"} 55deg, transparent 110deg)`,
          }}
        />
      )}
      {variant === "border-beam" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[1px] rounded-full bg-[var(--bg-secondary)]"
        />
      )}

      {/* Cursor-tracked radial spotlight */}
      {(variant === "spotlight" || variant === "glass" || variant === "metallic") && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(120px circle at ${spot.x}% ${spot.y}%, color-mix(in srgb, ${accent ?? "var(--accent)"} 28%, transparent), transparent 70%)`,
          }}
        />
      )}

      {/* Click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden
          className="pointer-events-none absolute h-12 w-12 rounded-full bg-white/30 animate-[ripple-out_0.6s_ease-out_forwards]"
          style={{ left: r.x, top: r.y }}
        />
      ))}

      {/* Content */}
      <span className="relative z-10 inline-flex items-center gap-2">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : success ? (
          <Check className="h-4 w-4" />
        ) : (
          icon
        )}

        {variant === "text-swap" ? (
          <span className="relative block overflow-hidden leading-tight">
            <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
              {children}
            </span>
            <span
              aria-hidden
              className="absolute inset-0 block translate-y-full text-[var(--accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
            >
              {children}
            </span>
          </span>
        ) : (
          <span>{children}</span>
        )}

        {showArrow && !loading && !success && (
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        )}
      </span>

      {/* Minimal underline bar */}
      {variant === "underline" && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-right scale-x-0 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:origin-left group-hover:scale-x-100"
          style={{ backgroundColor: accent ?? "var(--accent)" }}
        />
      )}
    </>
  );

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition:
      offset.x === 0 && offset.y === 0
        ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
        : "transform 0.12s ease-out",
  };

  if ("href" in props && props.href) {
    if (props.external || props.download) {
      return (
        <a
          ref={ref as React.RefObject<HTMLAnchorElement>}
          href={props.href}
          target={props.external ? "_blank" : undefined}
          rel={props.external ? "noopener noreferrer" : undefined}
          download={props.download}
          aria-label={ariaLabel}
          className={baseClass}
          style={style}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        aria-label={ariaLabel}
        className={baseClass}
        style={style}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={props.type ?? "button"}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      className={baseClass}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      {innerContent}
    </button>
  );
}
