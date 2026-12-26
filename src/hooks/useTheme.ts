"use client";

import { useReducedMotion } from "./useReducedMotion";
import { useCallback } from "react";
import { themes, type ThemeId } from "@/data/profile";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function useTheme() {
  const reduced = useReducedMotion();
  const theme = usePortfolioStore((s) => s.theme);
  const setThemeRaw = usePortfolioStore((s) => s.setTheme);

  const setTheme = useCallback(
    (nextTheme: ThemeId, origin?: { x: number; y: number }) => {
      if (typeof document === "undefined" || nextTheme === theme) return;

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!reduced && docWithTransition.startViewTransition) {
        const transition = docWithTransition.startViewTransition(() => {
          setThemeRaw(nextTheme);
        });
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 580,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {});
      } else {
        setThemeRaw(nextTheme);
      }
    },
    [theme, setThemeRaw, reduced]
  );

  const activeTheme = themes.find((t) => t.id === theme) ?? themes[0];

  return { theme, activeTheme, themes, setTheme };
}

