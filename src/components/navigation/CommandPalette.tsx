"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Cpu,
  Palette,
  Search,
  Terminal,
  Volume2,
  X,
} from "lucide-react";
import { projects } from "@/data/projects";
import { allSkills } from "@/data/skills";
import { useTheme } from "@/hooks/useTheme";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { soundEngine } from "@/lib/audio";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  action: () => void;
  icon: React.ReactNode;
}

export function CommandPalette() {
  const router = useRouter();
  const { themes, setTheme } = useTheme();
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const setSoundEnabled = usePortfolioStore((s) => s.setSoundEnabled);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        soundEngine.play("click");
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => {
      setOpen(true);
      soundEngine.play("click");
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("gk-open-command", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("gk-open-command", onCustomOpen);
    };
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const close = () => {
      setOpen(false);
      setQuery("");
    };
    const nav: CommandItem[] = [
      { id: "nav-home", group: "Navigate", label: "Home", subtitle: "Engineering portfolio", icon: <ArrowUpRight className="h-4 w-4" />, action: () => { router.push("/#home"); close(); } },
      { id: "nav-about", group: "Navigate", label: "About", subtitle: "Engineering Profile", icon: <ArrowUpRight className="h-4 w-4" />, action: () => { router.push("/#about"); close(); } },
      { id: "nav-skills", group: "Navigate", label: "Skills & Tech Loadout", subtitle: "Interactive Visualizers", icon: <Cpu className="h-4 w-4" />, action: () => { router.push("/#skills"); close(); } },
      { id: "nav-projects", group: "Navigate", label: "Projects", subtitle: "Selected engineering work", icon: <ArrowUpRight className="h-4 w-4" />, action: () => { router.push("/#projects"); close(); } },
      { id: "nav-lab", group: "Navigate", label: "Virtual Engineering Lab", subtitle: "3D Bench & Terminal", icon: <Terminal className="h-4 w-4" />, action: () => { router.push("/lab"); close(); } },
      { id: "nav-contact", group: "Navigate", label: "Contact", subtitle: "Gmail, GitHub and Instagram", icon: <ArrowUpRight className="h-4 w-4" />, action: () => { router.push("/#contact"); close(); } },
    ];
    const proj: CommandItem[] = projects.map((p) => ({
      id: `proj-${p.slug}`,
      group: "Projects",
      label: p.title,
      subtitle: p.category,
      icon: <ArrowUpRight className="h-4 w-4 text-[var(--accent)]" />,
      action: () => {
        router.push(p.route);
        close();
      },
    }));
    const themeItems: CommandItem[] = themes.map((t) => ({
      id: `theme-${t.id}`,
      group: "Switch Theme",
      label: t.name,
      subtitle: t.description,
      icon: <Palette className="h-4 w-4" style={{ color: t.swatches[2] }} />,
      action: () => {
        setTheme(t.id);
        close();
      },
    }));
    const skillItems: CommandItem[] = allSkills.slice(0, 12).map((s) => ({
      id: `skill-${s.id}`,
      group: "Skills",
      label: s.name,
      subtitle: s.status,
      icon: <Cpu className="h-3.5 w-3.5 text-[var(--fg-muted)]" />,
      action: () => {
        router.push("/#skills");
        close();
      },
    }));
    const prefs: CommandItem[] = [
      {
        id: "pref-sound",
        group: "Preferences",
        label: soundEnabled ? "Mute Interface Sound" : "Enable Interface Sound",
        subtitle: "Synthesized Web Audio micro-feedback",
        icon: <Volume2 className="h-4 w-4" />,
        action: () => {
          setSoundEnabled(!soundEnabled);
          close();
        },
      },
    ];
    return [...nav, ...proj, ...themeItems, ...prefs, ...skillItems];
  }, [router, themes, setTheme, soundEnabled, setSoundEnabled]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.subtitle?.toLowerCase().includes(q) ?? false)
    );
  }, [items, query]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="cmd-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[110] bg-black/65 backdrop-blur-sm"
          />
          <motion.div
            key="cmd-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[12vh] left-1/2 z-[115] w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Search className="h-4 w-4 text-[var(--accent)] shrink-0" />
              <input
                type="text"
                autoFocus
                aria-label="Search commands"
                value={query}
                onKeyDown={e=>{
                  if(e.key==="Enter"&&!e.nativeEvent.isComposing) filtered[0]?.action();
                }}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to page, 3D project, skill, or theme..."
                className="flex-1 bg-transparent text-sm text-[var(--fg)] outline-none placeholder:text-[var(--fg-muted)]"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
                className="rounded p-1 text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div data-lenis-prevent className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="p-6 text-center text-xs text-[var(--fg-muted)]">
                  No matching commands or skills found.
                </p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[var(--fg-muted)] shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--fg)] truncate">
                          {item.label}
                        </p>
                        {item.subtitle && (
                          <p className="text-[11px] text-[var(--fg-muted)] truncate">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-tech text-[9px] uppercase text-[var(--fg-muted)] shrink-0">
                      {item.group}
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 font-mono-tech text-[9px] uppercase text-[var(--fg-muted)]">
              <span>Quick Command Palette</span>
              <span>ESC to close · Ctrl+K</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
