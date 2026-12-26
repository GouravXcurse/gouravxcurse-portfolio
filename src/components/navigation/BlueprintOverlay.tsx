"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { soundEngine } from "@/lib/audio";

/**
 * Press `G` anywhere (outside inputs) to toggle an architectural
 * CAD / 21st.dev layout grid inspector overlay.
 */
export function BlueprintOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === "g") {
        soundEngine.play("click");
        setVisible((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cad-grid"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-0 z-[52]"
        >
          <div className="mx-auto grid h-full max-w-[1440px] grid-cols-4 md:grid-cols-12 gap-4 px-6 sm:px-10 md:px-14">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-full border-x border-[var(--accent)]/12 bg-[var(--accent)]/[0.025]"
              />
            ))}
          </div>
          <div className="fixed bottom-4 left-4 rounded-full border border-[var(--accent)]/40 bg-[var(--glass-bg)] px-3 py-1 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[var(--accent)] backdrop-blur-md">
            CAD Grid ON · Press G to hide
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
