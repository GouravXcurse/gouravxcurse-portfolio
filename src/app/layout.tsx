import type { Metadata, Viewport } from "next";

import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import "./studio.css";
import "./cinema.css";
import { AppProviders } from "@/components/navigation/AppProviders";
import { profile } from "@/data/profile";
import { getActiveSocialLinks } from "@/data/social";

// Run before the first body node can paint, including streamed responses.
const prepareOpening = `(() => {
  if (location.pathname !== "/" || performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
  let prefs;
  try { prefs = JSON.parse(localStorage.getItem("gk-portfolio-preferences-v11"))?.state; } catch {}
  if (prefs?.qualityMode === "performance" ||
      (prefs?.reducedMotionOverride ?? matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  const root = document.documentElement;
  root.dataset.introPending = "true";
  const release = () => { delete root.dataset.introPending; };
  window.addEventListener("pagehide", release, {once:true});
  setTimeout(release, 12000);
})();`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: "Gourav Koshti — Embedded Systems, IoT & Robotics",
    template: "%s | Gourav Koshti",
  },
  description:
    "Engineering portfolio of Gourav Koshti — Electronics & Communication Engineering student exploring embedded systems, ESP32 hardware, robotics, and connected machines.",
  openGraph: {
    title: "Gourav Koshti — Embedded Systems, IoT & Robotics",
    description:
      "Interactive 3D engineering portfolio featuring ESP32 Drone, Kiro AI Desktop Robot, Smart Solar Power Monitor, and AI Home Automation.",
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#080909",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    description: profile.shortBio,
    knowsAbout: profile.interests,
    url: profile.siteUrl,
    sameAs: getActiveSocialLinks().filter((s) => s.icon !== "mail").map(link => link.url),
  };

  return (
    <html
      lang="en"
      data-theme="signal"

      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prepareOpening }} />
      </head>
      <body className="antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
