"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface SkillCoreVisualizerProps {
  groupId: string;
  code: string;
  title: string;
  subtitle: string;
}

/**
 * Pure real-code interactive Canvas2D engineering visualizer.
 * Zero AI images — draws live hardware waveforms, protocol bit-streams,
 * interactive pin matrices, firmware loops, and 3D-projected kinematics.
 */
export function SkillCoreVisualizer({
  groupId,
  code,
  title,
  subtitle,
}: SkillCoreVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { activeTheme } = useTheme();
  const reduced = useReducedMotion();
  const accent = activeTheme.swatches[2];
  const isLight = !activeTheme.isDark;
  const [hoverInfo, setHoverInfo] = useState<string>("LIVE SIGNAL");
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const drawGrid = (w: number, h: number) => {
      ctx.strokeStyle = isLight
        ? "rgba(17,17,17,0.06)"
        : "rgba(255,255,255,0.055)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const draw = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      if (!reduced) t += 0.025;

      ctx.clearRect(0, 0, w, h);
      drawGrid(w, h);

      const fg = isLight ? "#111111" : "#f4f2ed";
      const muted = isLight ? "rgba(17,17,17,0.45)" : "rgba(255,255,255,0.4)";

      if (groupId === "electronics") {
        // Dual-channel live analog/PWM oscilloscope
        const mid = h * 0.46;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < w; x += 2) {
          const y = mid + Math.sin(x * 0.032 - t * 2.2) * (h * 0.16);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = muted;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = 0; x < w; x += 2) {
          const phase = ((x * 0.015 - t * 0.85) % 1 + 1) % 1;
          const y = mid + (phase < 0.35 ? -h * 0.12 : h * 0.12) + h * 0.08;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Cursor crosshair voltage probe
        if (pointerRef.current.active) {
          const px = pointerRef.current.x * w;
          const py = pointerRef.current.y * h;
          ctx.strokeStyle = accent;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(px, 0);
          ctx.lineTo(px, h);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (groupId === "communication") {
        // Live protocol timing diagram: SCL / SDA / UART TX
        const tracks = [
          { label: "SCL", y: h * 0.28, kind: "clock" },
          { label: "SDA", y: h * 0.48, kind: "data" },
          { label: "UART", y: h * 0.68, kind: "uart" },
        ];
        ctx.font = "600 10px monospace";
        tracks.forEach((tr, ti) => {
          ctx.fillStyle = ti === 1 ? accent : muted;
          ctx.fillText(tr.label, 18, tr.y + 4);
          ctx.strokeStyle = ti === 1 ? accent : fg;
          ctx.globalAlpha = ti === 1 ? 0.95 : 0.45;
          ctx.lineWidth = ti === 1 ? 2 : 1.4;
          ctx.beginPath();
          const startX = 62;
          const seg = 28;
          const shift = (t * 48) % seg;
          let prevY = tr.y;
          for (let i = -1; i <= Math.ceil((w - startX) / seg) + 1; i++) {
            const bx = startX + i * seg - shift;
            let bit = 0;
            if (tr.kind === "clock") bit = (i + Math.floor(t * 1.7)) % 2 === 0 ? 1 : 0;
            else if (tr.kind === "data")
              bit = Math.sin((i + Math.floor(t * 1.7)) * 1.7) > 0.1 ? 1 : 0;
            else bit = Math.cos((i + Math.floor(t * 1.7)) * 2.3) > -0.15 ? 1 : 0;
            const y = tr.y + (bit ? -14 : 14);
            if (i === -1) ctx.moveTo(bx, y);
            else {
              ctx.lineTo(bx, prevY);
              ctx.lineTo(bx, y);
            }
            ctx.lineTo(bx + seg, y);
            prevY = y;
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        });
      } else if (groupId === "microcontrollers") {
        // Architectural IC Die + Pin Bus Matrix
        const cx = w * 0.5;
        const cy = h * 0.46;
        const boxW = Math.min(130, w * 0.34);
        const boxH = Math.min(130, h * 0.42);
        ctx.strokeStyle = fg;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);
        ctx.globalAlpha = 1;

        // Inner silicon die pulse
        const inner = boxW * 0.56;
        ctx.fillStyle = isLight ? "rgba(17,17,17,0.05)" : "rgba(255,255,255,0.04)";
        ctx.fillRect(cx - inner / 2, cy - inner / 2, inner, inner);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - inner / 2, cy - inner / 2, inner, inner);

        // Animated pins & traveling bus pulses
        const pins = 8;
        for (let i = 0; i < pins; i++) {
          const py = cy - boxH / 2 + (boxH / (pins + 1)) * (i + 1);
          const pulse = (Math.sin(t * 3.2 - i * 0.75) + 1) * 0.5;
          ctx.strokeStyle = pulse > 0.62 ? accent : muted;
          ctx.lineWidth = pulse > 0.62 ? 2 : 1;
          ctx.beginPath();
          ctx.moveTo(cx - boxW / 2, py);
          ctx.lineTo(cx - boxW / 2 - 42, py);
          ctx.moveTo(cx + boxW / 2, py);
          ctx.lineTo(cx + boxW / 2 + 42, py);
          ctx.stroke();

          if (pulse > 0.75) {
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(cx - boxW / 2 - 42 * (1 - pulse), py, 2.5, 0, Math.PI * 2);
            ctx.arc(cx + boxW / 2 + 42 * (1 - pulse), py, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = fg;
        ctx.font = "600 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("ESP32 CORE", cx, cy + 4);
        ctx.textAlign = "left";
      } else if (groupId === "programming") {
        // Real-time embedded execution timeline (BOOT -> ISR -> CTRL -> IO)
        const stages = ["BOOT", "SENSORS", "CONTROL", "COMMS", "SLEEP"];
        const startX = w < 360 ? 0 : 28;
        const barW = w - 2 * startX;
        const step = barW / stages.length;
        const activeIdx = Math.floor((t * 0.9) % stages.length);

        stages.forEach((st, i) => {
          const x = startX + i * step;
          const y = h * 0.42;
          const isActive = i === activeIdx;
          ctx.strokeStyle = isActive ? accent : muted;
          ctx.lineWidth = isActive ? 2 : 1;
          ctx.fillStyle = isActive
            ? isLight
              ? "rgba(29,78,216,0.12)"
              : "rgba(255,255,255,0.06)"
            : "transparent";
          ctx.fillRect(x + 4, y - 22, step - 8, 44);
          ctx.strokeRect(x + 4, y - 22, step - 8, 44);

          ctx.fillStyle = isActive ? accent : fg;
          ctx.font = "600 10px monospace";
          ctx.textAlign = "center";
          ctx.fillText(st, x + step / 2, y + 4, step - 12);
        });
        ctx.textAlign = "left";

        // Moving execution scan marker
        const scanX = startX + (((t * 0.9) % stages.length) / stages.length) * barW;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(scanX, h * 0.25);
        ctx.lineTo(scanX, h * 0.6);
        ctx.stroke();
      } else {
        // 3D-projected vector lattice (AI / VLSI / Robotics kinematics)
        const cx = w * 0.5;
        const cy = h * 0.44;
        const rotY = t * 0.55 + (pointerRef.current.x - 0.5) * 1.4;
        const rotX = 0.45 + (pointerRef.current.y - 0.5) * 0.9;
        const nodes: [number, number, number][] = [];
        for (let i = 0; i < 16; i++) {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          nodes.push([
            Math.sin(phi) * Math.cos(theta) * 78,
            Math.cos(phi) * 78,
            Math.sin(phi) * Math.sin(theta) * 78,
          ]);
        }
        const projected = nodes.map(([x, y, z]) => {
          const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
          const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
          const y1 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
          const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
          const scale = 240 / (240 + z2);
          return { sx: cx + x1 * scale, sy: cy + y1 * scale, scale };
        });

        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.26;
        ctx.lineWidth = 1;
        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const dx = projected[i].sx - projected[j].sx;
            const dy = projected[i].sy - projected[j].sy;
            if (dx * dx + dy * dy < 6800) {
              ctx.beginPath();
              ctx.moveTo(projected[i].sx, projected[i].sy);
              ctx.lineTo(projected[j].sx, projected[j].sy);
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1;
        projected.forEach((p, idx) => {
          ctx.fillStyle = idx % 4 === 0 ? accent : fg;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 2.2 * p.scale + 0.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [groupId, accent, isLight, reduced]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    pointerRef.current = { x, y, active: true };
    if (groupId === "electronics") {
      setHoverInfo(`${(x * 10).toFixed(1)} ms · ${((0.5 - y) * 6.6).toFixed(2)} V`);
    } else if (groupId === "communication") {
      setHoverInfo(`BUS ACTIVE · ${(x * 100).toFixed(0)}%`);
    } else {
      setHoverInfo("INTERACTIVE · MOVE POINTER");
    }
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => {
        pointerRef.current.active = false;
        setHoverInfo("LIVE SIGNAL");
      }}
      className="relative flex min-h-[340px] flex-col justify-between overflow-hidden border border-[var(--border-strong)] bg-[var(--surface)] backdrop-blur-md p-6 md:p-7"
    >
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
          {code} · {subtitle}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[9px] uppercase text-[var(--fg-muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
          {hoverInfo}
        </span>
      </div>

      {/* Live Procedural Canvas */}
      <canvas
        ref={canvasRef}
        className="my-4 h-[210px] w-full min-w-0 block"
        aria-label={`Interactive engineering visualizer for ${title}`}
      />

      <div className="relative z-10 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--fg)]">
          {title}
        </h3>
        <p className="mt-1.5 text-xs md:text-sm text-[var(--fg-secondary)]">
          Interactive simulation
        </p>
      </div>
    </div>
  );
}
