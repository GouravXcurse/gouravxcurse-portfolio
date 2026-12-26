"use client";

import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  Github,
  Instagram,
  Linkedin,
  Mail,
} from "lucide-react";
import { CanvasShell } from "@/components/three/CanvasShell";
import {
  ControlledOrbitRig,
  ZoomControlsHUD,
  type ZoomActionRef,
} from "@/components/three/CameraZoomRig";
import { GlobeModel } from "@/components/three/GlobeModel";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { getActiveSocialLinks } from "@/data/social";
import { useTheme } from "@/hooks/useTheme";
import { soundEngine } from "@/lib/audio";

function SocialIcon({ kind }: { kind: "github" | "instagram" | "linkedin" | "mail" }) {
  if (kind === "github") return <Github className="h-4 w-4" />;
  if (kind === "linkedin") return <Linkedin className="h-4 w-4" />;
  if (kind === "instagram") return <Instagram className="h-4 w-4" />;
  return <Mail className="h-4 w-4" />;
}

const GLOBE_CAM_POS: [number, number, number] = [0, 0.5, 5.4];

export function ContactSection() {
  const { activeTheme } = useTheme();
  const accent = activeTheme.swatches[2];
  const globeZoomRef = useRef<ZoomActionRef | null>(null);
  const [wheelZoom, setWheelZoom] = useState(false);

  return (
    <section
      id="contact"
      className="relative hairline-t bg-[var(--bg)]/56 backdrop-blur-[4px] py-28 md:py-36 px-6 sm:px-10 md:px-14"
    >
      <div className="mx-auto max-w-[1440px] grid grid-cols-1 gap-16 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6">
          <FadeUp>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Contact
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.8rem,6vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-[var(--fg)]">
              Let’s build together
            </h2>
            <p className="mt-5 max-w-sm text-sm md:text-base leading-relaxed text-[var(--fg-secondary)]">
              Open to internships and collaborations in embedded systems and robotics. Email me, message me on Instagram or explore my work on GitHub.
            </p>
          </FadeUp>

          {/* Rotating Sculptural Wireframe Globe */}
          <div className="relative mt-8 h-[250px] w-full max-w-[320px] opacity-95">
            <CanvasShell
              camera={{ position: GLOBE_CAM_POS, fov: 38 }}
              shadows={false}
              ariaLabel="Rotating sculptural wireframe globe"
            >
              <ambientLight intensity={0.48} />
              <pointLight position={[5, 5, 5]} intensity={1.3} color={accent} />
              <GlobeModel accent={accent} />
              <ControlledOrbitRig
                actionRef={globeZoomRef}
                wheelZoom={wheelZoom}
                defaultPosition={GLOBE_CAM_POS}
                minDistance={2.8}
                maxDistance={10}
              />
            </CanvasShell>
            <ZoomControlsHUD
              actionRef={globeZoomRef}
              wheelZoom={wheelZoom}
              onToggleWheelZoom={() => setWheelZoom((w) => !w)}
              className="bottom-2 right-2"
            />
          </div>
        </div>

        <FadeUp delay={0.1} className="lg:col-span-6 lg:self-center">
          <div className="border-t border-[var(--border-strong)]">
            {getActiveSocialLinks().map(s => (
              <a key={s.id} href={s.url} target={s.icon === "mail" ? undefined : "_blank"} rel="noopener noreferrer"
                onClick={() => soundEngine.play("transition")}
                className="group flex items-center gap-4 border-b border-[var(--border-strong)] py-7 hover:text-[var(--accent)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--accent)]">
                  <SocialIcon kind={s.icon} />
                </span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <span className="block text-xl font-medium">{s.label}</span>
                  <span className="font-mono-tech text-sm text-[var(--fg-secondary)]">{s.handle}</span>
                </span>
                <ArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"/>
              </a>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
