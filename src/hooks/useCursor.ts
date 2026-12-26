"use client";

import { usePortfolioStore, type CursorVariant } from "@/store/usePortfolioStore";

export function useCursor() {
  const setCursor = usePortfolioStore((s) => s.setCursor);

  const bindCursor = (
    variant: CursorVariant,
    label?: string,
    accent?: string | null
  ) => ({
    onMouseEnter: () => setCursor(variant, label, accent ?? null),
    onMouseLeave: () => setCursor("default", "", null),
  });

  return { setCursor, bindCursor };
}
