"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { soundEngine } from "@/lib/audio";

export function ScrollToTopButton() {
  const { scrollY } = useScrollProgress();
  const visible = scrollY > 480;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="scroll-top-fab"
          type="button"
          onClick={() => {
            soundEngine.play("click");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: 0.25 }}
          aria-label="Scroll back to top"
          className="no-print anime-btn fixed bottom-6 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--glass-bg)] text-[var(--fg)] backdrop-blur-xl shadow-lg hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
