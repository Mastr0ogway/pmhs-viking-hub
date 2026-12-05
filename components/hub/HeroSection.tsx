"use client";

import { Search, Sparkles } from "lucide-react";
import { Kbd } from "@/components/hub/ui/Kbd";

export interface QuickChipItem {
  label: string;
  query: string;
}

interface HeroSectionProps {
  clubCount: number;
  quickChips: readonly QuickChipItem[];
  onOpenSearch: (initialQuery?: string) => void;
}

export function HeroSection({
  clubCount,
  quickChips,
  onOpenSearch,
}: HeroSectionProps) {
  const visibleChips = quickChips.slice(0, 4);

  return (
    <section
      aria-label="Pittsford Mendon Navigation Hero"
      className="relative overflow-hidden rounded-3xl border border-navy/15 bg-navy text-white shadow-lg"
    >
      {/* Subtle Gold & Navy-Light Radial Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-gold/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-24 h-72 w-72 rounded-full bg-navy-light/85 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-gold via-gold-light to-gold"
      />

      <div className="relative mx-auto max-w-3xl px-5 py-7 text-center sm:px-8 sm:py-9">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-navy-dark/75 px-3 py-1 text-[11px] font-semibold tracking-wide text-gold">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>Pittsford Mendon High School · Viking Resource Hub</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
          Your Guide to{" "}
          <span className="text-gold">Pittsford Mendon.</span>
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-slate-200 sm:text-sm">
          Find student clubs and advisors, map out AP, Honors, and accelerated
          coursework, and follow step-by-step checklists for school forms.
        </p>

        {/* Tactile Spotlight Search Bar Button */}
        <div className="mx-auto mt-5 max-w-xl">
          <button
            type="button"
            onClick={() => onOpenSearch("")}
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-white/20 bg-white px-4 py-3 text-left text-slate-600 shadow-md transition duration-150 hover:-translate-y-0.5 hover:border-gold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/50 sm:px-5 sm:py-3.5"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy text-gold transition group-hover:bg-navy-light">
                <Search className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate text-xs font-medium text-slate-500 sm:text-sm">
                Search {clubCount}+ clubs, AP courses, working papers, or
                advisors...
              </span>
            </span>

            <span className="flex shrink-0 items-center">
              <Kbd className="border-navy/20 bg-surface px-2 py-0.5 text-xs font-bold text-navy">
                ⌘K
              </Kbd>
            </span>
          </button>
        </div>

        {/* Streamlined Single-Row Quick Jump Bar (4 highest-utility chips) */}
        {visibleChips.length > 0 && (
          <div className="scrollbar-none -mx-1 mt-4 flex items-center justify-start gap-2 overflow-x-auto px-1 pb-0.5 sm:justify-center">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-gold/90">
              Quick Jump:
            </span>
            {visibleChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => onOpenSearch(chip.query)}
                className="inline-flex min-h-[32px] shrink-0 items-center rounded-full border border-gold/35 bg-navy-dark/70 px-3 py-1 text-xs font-semibold text-white transition hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
