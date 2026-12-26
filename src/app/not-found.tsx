import Link from "next/link";
import { GKMonogram } from "@/components/animations/GKMonogram";
import { AnimatedButton } from "@/components/animations/AnimatedButton";

export default function NotFound() {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
      <GKMonogram className="h-12 text-[var(--fg)] mb-8" animated />
      <p className="font-mono-tech text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
        Signal Lost · Error 404
      </p>
      <h1 className="mt-4 font-display text-5xl md:text-7xl font-bold tracking-[-0.04em]">
        Route Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm md:text-base text-[var(--fg-secondary)]">
        The circuit path you followed doesn&apos;t connect to an active page in
        this engineering portfolio.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <AnimatedButton href="/" variant="magnetic" size="lg" showArrow>
          Return Home
        </AnimatedButton>
        <Link
          href="/lab"
          className="inline-flex h-14 items-center rounded-full border border-[var(--border-strong)] px-7 text-sm font-medium hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          Open Virtual Lab
        </Link>
      </div>
    </div>
  );
}
