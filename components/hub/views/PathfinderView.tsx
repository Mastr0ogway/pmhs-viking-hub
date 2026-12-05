"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  GraduationCap,
  Hammer,
  HandHeart,
  HeartPulse,
  Layers,
  Link2,
  ListChecks,
  MapPin,
  Palette,
  Scale,
  Search,
  Sparkles,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { CategoryPill } from "@/components/hub/ui/CategoryPill";
import { SectionHeader } from "@/components/hub/ui/SectionHeader";
import { useCopyFeedback } from "@/components/hub/ui/useCopyFeedback";
import { cleanDescription, parseGuideSteps } from "@/lib/format";
import { useGuideProgress } from "@/lib/guide-progress";
import { formatPathfinderHash, type HubRecordRef } from "@/lib/hub-records";
import {
  DEFAULT_PATHFINDER_TOPIC,
  generatePathfinderMatches,
  GRADE_STAGE_OPTIONS,
  INTEREST_FIELDS,
  STRENGTH_OPTIONS,
  type GradeStage,
  type PathfinderIconName,
  type PathfinderTopicSlug,
  type StrengthId,
} from "@/lib/pathfinder";
import type { HubDataPayload } from "@/types/hub";

interface PathfinderViewProps {
  data: Pick<HubDataPayload, "clubs" | "pathways" | "guides">;
  selectedTopic: PathfinderTopicSlug;
  customQuery: string;
  onSelectTopic: (slug: PathfinderTopicSlug) => void;
  onCustomQueryChange: (query: string) => void;
  onOpenRecord: (ref: HubRecordRef) => void;
  onOpenSearch: (initialQuery?: string) => void;
}

const INITIAL_CLUB_LIMIT = 6;

function FieldIcon({
  name,
  className,
}: {
  name: PathfinderIconName;
  className?: string;
}) {
  switch (name) {
    case "cpu":
      return <Cpu className={className} aria-hidden="true" />;
    case "wrench":
      return <Wrench className={className} aria-hidden="true" />;
    case "heart-pulse":
      return <HeartPulse className={className} aria-hidden="true" />;
    case "briefcase":
      return <Briefcase className={className} aria-hidden="true" />;
    case "scale":
      return <Scale className={className} aria-hidden="true" />;
    case "palette":
      return <Palette className={className} aria-hidden="true" />;
    case "hammer":
      return <Hammer className={className} aria-hidden="true" />;
    case "hand-heart":
      return <HandHeart className={className} aria-hidden="true" />;
  }
}

export function PathfinderView({
  data,
  selectedTopic,
  customQuery,
  onSelectTopic,
  onCustomQueryChange,
  onOpenRecord,
  onOpenSearch,
}: PathfinderViewProps) {
  const [selectedGrade, setSelectedGrade] = useState<GradeStage>("all");
  const [selectedStrength, setSelectedStrength] = useState<StrengthId | null>(
    null,
  );
  const [expandedClubsKey, setExpandedClubsKey] = useState<string | null>(null);

  const { copiedKey, copy } = useCopyFeedback(2000);
  const { getCompletedSteps, isHydrated } = useGuideProgress();

  const trimmedCustomQuery = customQuery.trim();
  const isCustomActive = trimmedCustomQuery.length > 0;
  const activeContextKey = isCustomActive
    ? `q:${trimmedCustomQuery}`
    : `t:${selectedTopic}`;
  const showAllClubs = expandedClubsKey === activeContextKey;

  const result = useMemo(
    () =>
      generatePathfinderMatches(
        {
          topicSlug: isCustomActive ? null : selectedTopic,
          customQuery: trimmedCustomQuery,
          strength: selectedStrength,
          grade: selectedGrade,
        },
        data,
      ),
    [
      data,
      isCustomActive,
      selectedTopic,
      trimmedCustomQuery,
      selectedStrength,
      selectedGrade,
    ],
  );

  const totalLiveMatches =
    result.matchedClubs.length +
    result.matchedPathways.length +
    result.matchedGuides.length;

  const visibleClubs = showAllClubs
    ? result.matchedClubs
    : result.matchedClubs.slice(0, INITIAL_CLUB_LIMIT);

  const hasMoreClubs = result.matchedClubs.length > INITIAL_CLUB_LIMIT;

  const totalIndexedResources =
    data.clubs.length + data.pathways.length + data.guides.length;

  function handleCopyPathLink() {
    if (typeof window === "undefined") return;
    const hash = formatPathfinderHash({
      topic: isCustomActive ? null : selectedTopic,
      query: isCustomActive ? trimmedCustomQuery : null,
      recordId: null,
    });
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    void copy("pathfinder-share", fullUrl);
  }

  const isCopied = copiedKey === "pathfinder-share";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Interest & Career Explorer"
        title="Find Your Path"
        description="Discover PMHS clubs, courses, EMCC programs, and career directions matched dynamically to your interests, strengths, and grade level."
        count={totalIndexedResources}
        countLabel="live resources matched"
        icon={<Compass className="h-6 w-6" aria-hidden="true" />}
        onOpenSearch={() => onOpenSearch("")}
      />

      {/* Interactive Interest, Grade & Strength Selector Panel */}
      <section
        aria-label="Choose Your Interests, Grade, and Strengths"
        className="no-print space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        {/* 1. Free-Text Interest Search + Shareable Link Button */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={customQuery}
              onChange={(e) => onCustomQueryChange(e.target.value)}
              placeholder="Type an interest, skill, or career — e.g. engineering, medicine, finance, culinary, music..."
              aria-label="Type an interest, skill, or career"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-surface py-2 pr-10 pl-10 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-sm"
            />
            {customQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onCustomQueryChange("")}
                aria-label="Clear custom interest search"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyPathLink}
            className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              isCopied
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-navy/15 bg-surface text-navy hover:border-gold hover:bg-gold-light"
            }`}
          >
            {isCopied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>Copied path link!</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
                <span>Copy Shareable Path Link</span>
              </>
            )}
          </button>
        </div>

        {/* 2. 8 Preset Interest & Career Fields (Horizontal scroll on mobile, 2x4 grid on desktop) */}
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Explore by Field
          </p>
          <div
            role="tablist"
            aria-label="Interest and career fields"
            className="scrollbar-none -mx-1 flex items-stretch gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0"
          >
            {INTEREST_FIELDS.map((field) => {
              // When customQuery is active, do NOT highlight any preset field pill as active
              const isSelected =
                !isCustomActive && selectedTopic === field.slug;
              return (
                <button
                  key={field.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectTopic(field.slug)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:shrink ${
                    isSelected
                      ? "border-navy bg-navy text-white shadow-xs"
                      : "border-slate-200/90 bg-surface text-navy hover:border-gold hover:bg-gold-light"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isSelected
                        ? "bg-navy-dark/80 text-gold"
                        : "bg-white text-navy shadow-2xs"
                    }`}
                  >
                    <FieldIcon name={field.iconName} className="h-4 w-4" />
                  </span>
                  <span className="leading-snug whitespace-nowrap md:whitespace-normal">
                    {field.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Lightweight Refinement Row: Optional Grade Stage + Optional Strength */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Grade Stage Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Grade:
            </span>
            {GRADE_STAGE_OPTIONS.map((option) => {
              const isSelected = selectedGrade === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedGrade(option.id)}
                  className={`inline-flex min-h-[32px] items-center rounded-lg border px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "border-navy bg-navy text-gold"
                      : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
                  }`}
                >
                  {option.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Strength Modifier Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Strength:
            </span>
            {STRENGTH_OPTIONS.map((strength) => {
              const isSelected = selectedStrength === strength.id;
              return (
                <button
                  key={strength.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedStrength(isSelected ? null : strength.id)
                  }
                  className={`inline-flex min-h-[32px] items-center rounded-lg border px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "border-gold bg-gold-light text-navy-dark"
                      : "border-slate-200 bg-surface text-slate-600 hover:border-gold hover:text-navy"
                  }`}
                >
                  {strength.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Topic Summary Strip */}
      <div className="flex flex-col gap-2 rounded-2xl border border-navy/15 bg-white px-5 py-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
            <FieldIcon name={result.activeField.iconName} className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-navy sm:text-lg">
              {result.activeField.label}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {result.activeField.summary}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <span className="rounded-full border border-navy/15 bg-surface px-2.5 py-1 font-mono text-navy">
            {result.matchedClubs.length}{" "}
            {result.matchedClubs.length === 1 ? "club" : "clubs"}
          </span>
          <span className="rounded-full border border-gold/50 bg-gold-light px-2.5 py-1 font-mono text-navy-dark">
            {result.matchedPathways.length}{" "}
            {result.matchedPathways.length === 1 ? "pathway" : "pathways"}
          </span>
          <span className="rounded-full border border-slate-200 bg-surface px-2.5 py-1 font-mono text-slate-700">
            {result.matchedGuides.length}{" "}
            {result.matchedGuides.length === 1 ? "guide" : "guides"}
          </span>
        </div>
      </div>

      {/* Optional Grade-Stage Focus Banner */}
      {result.gradeTip && (
        <div className="flex items-start gap-3 rounded-2xl border border-gold/50 bg-gold-light/60 px-5 py-4 text-navy-dark">
          <Sparkles
            className="mt-0.5 h-5 w-5 shrink-0 text-navy"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-navy">
              {result.gradeTip.heading}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-navy-dark/90 sm:text-sm">
              {result.gradeTip.summary}
            </p>
          </div>
        </div>
      )}

      {/* Zero-Match Recovery State (for unmatched custom queries) */}
      {totalLiveMatches === 0 && (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-2xs sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/10 text-navy">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-navy">
            No direct PMHS matches for &ldquo;{trimmedCustomQuery}&rdquo;
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            Try picking one of the 8 core interest areas below or run a full
            keyword search across all clubs, pathways, and guides.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {INTEREST_FIELDS.map((field) => (
              <button
                key={field.slug}
                type="button"
                onClick={() => onSelectTopic(field.slug)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>{field.shortLabel}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTopic(DEFAULT_PATHFINDER_TOPIC)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-navy/15 bg-white px-4 py-2 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light"
            >
              <span>Reset Pathfinder</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSearch(trimmedCustomQuery)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Search className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Open Global Search (⌘K)</span>
            </button>
          </div>
        </div>
      )}

      {/* Recommendations Sections */}
      {totalLiveMatches > 0 && (
        <div className="space-y-8">
          {/* SECTION A: Career Paths to Explore */}
          {result.careerPaths.length > 0 && (
            <section aria-label="Career Paths to Explore" className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Section A · Career Exploration
                  </p>
                  <h3 className="text-lg font-extrabold tracking-tight text-navy">
                    Career Paths to Explore
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {result.careerPaths.map((career) => (
                  <article
                    key={career.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs"
                  >
                    <div>
                      <h4 className="text-sm font-extrabold text-navy sm:text-base">
                        {career.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {career.description}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Skills to Build at PMHS
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {career.keySkills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center rounded-lg border border-navy/10 bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-navy"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* SECTION B: Recommended PMHS Clubs & Extracurriculars (Live) */}
          {result.matchedClubs.length > 0 && (
            <section
              aria-label="Recommended PMHS Clubs and Extracurriculars"
              className="space-y-3.5"
            >
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Section B · Live PMHS Directory
                  </p>
                  <h3 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-navy">
                    <Users className="h-5 w-5 text-gold" aria-hidden="true" />
                    <span>
                      Recommended PMHS Clubs ({result.matchedClubs.length})
                    </span>
                  </h3>
                </div>

                {hasMoreClubs && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedClubsKey(showAllClubs ? null : activeContextKey)
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-navy/15 bg-white px-3 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {showAllClubs ? (
                      <>
                        <span>Show fewer</span>
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>
                          Show all {result.matchedClubs.length} matches
                        </span>
                        <ChevronDown
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
                )}
              </div>

              <motion.div
                layout
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {visibleClubs.map(({ record: club, matchReason }) => {
                  const cleanedDesc = cleanDescription(club.Description);
                  return (
                    <motion.button
                      layout
                      key={club.Club_ID}
                      type="button"
                      onClick={() =>
                        onOpenRecord({ kind: "club", record: club })
                      }
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <CategoryPill tone="navy">
                            {club.Category}
                          </CategoryPill>
                          <span className="rounded-full border border-gold/50 bg-gold-light px-2 py-0.5 text-[10px] font-bold text-navy-dark">
                            {matchReason}
                          </span>
                        </div>

                        <h4 className="mt-3 text-base font-extrabold leading-snug text-navy group-hover:text-navy-light">
                          {club.Club_Name}
                        </h4>

                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {cleanedDesc}
                        </p>
                      </div>

                      <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                        <p className="flex items-center gap-1.5">
                          <User
                            className="h-3.5 w-3.5 shrink-0 text-navy"
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium text-slate-800">
                            {club.Advisor_Name}
                          </span>
                        </p>
                        <div className="flex items-center justify-between gap-2 text-slate-500">
                          <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {club.Location_Room}
                            </span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-navy">
                            <span>Inspect</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </section>
          )}

          {/* SECTION C: Recommended Academic Pathways, Electives & Action Guides (Live) */}
          {(result.matchedPathways.length > 0 ||
            result.matchedGuides.length > 0) && (
            <section
              aria-label="Recommended Academic Pathways, Electives, and Action Guides"
              className="space-y-5"
            >
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Section C · Academics &amp; Next Steps
                </p>
                <h3 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-navy">
                  <GraduationCap
                    className="h-5 w-5 text-gold"
                    aria-hidden="true"
                  />
                  <span>
                    Recommended Academic Pathways, Electives &amp; Action Guides
                  </span>
                </h3>
              </div>

              {/* Matched Academic Pathways */}
              {result.matchedPathways.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {result.matchedPathways.map(
                    ({ record: pathway, matchReason, highlightedPrograms }) => (
                      <button
                        key={pathway.Pathway_ID}
                        type="button"
                        onClick={() =>
                          onOpenRecord({ kind: "pathway", record: pathway })
                        }
                        className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <CategoryPill tone="gold">
                                {pathway.Track_Type}
                              </CategoryPill>
                              <CategoryPill tone="navy">
                                {pathway.Grade_Levels}
                              </CategoryPill>
                            </div>
                            <span className="font-mono text-[11px] font-bold text-slate-400">
                              {pathway.Pathway_ID}
                            </span>
                          </div>

                          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <Layers
                              className="h-3.5 w-3.5 text-navy"
                              aria-hidden="true"
                            />
                            <span>{pathway.Department}</span>
                          </p>

                          <h4 className="mt-1 text-base font-extrabold leading-snug text-navy group-hover:text-navy-light">
                            {pathway.Program_Or_Course_Title}
                          </h4>

                          {/* Highlighted matching EMCC programs or Social Studies electives */}
                          {highlightedPrograms.length > 0 ? (
                            <div className="mt-3 rounded-xl border border-gold/50 bg-gold-light/45 p-3">
                              <p className="text-[10px] font-extrabold uppercase tracking-wider text-navy-dark">
                                Matched Programs &amp; Electives
                              </p>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {highlightedPrograms.map((prog) => (
                                  <span
                                    key={prog}
                                    className="inline-flex items-center rounded-lg border border-gold/70 bg-white px-2.5 py-1 text-xs font-bold text-navy-dark shadow-2xs"
                                  >
                                    {prog}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                              {pathway.Description_And_Details}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                          <span className="truncate font-semibold text-slate-500">
                            {matchReason}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-navy">
                            <span>Open Pathway</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </button>
                    ),
                  )}
                </div>
              )}

              {/* Matched "How Do I...?" Student Action Guides */}
              {result.matchedGuides.length > 0 && (
                <div className="space-y-2.5">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-navy">
                    <ListChecks
                      className="h-4 w-4 text-gold"
                      aria-hidden="true"
                    />
                    <span>Helpful &ldquo;How Do I...?&rdquo; Guides</span>
                  </p>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {result.matchedGuides.map(({ record: guide, matchReason }) => {
                      const { steps, isNumbered } = parseGuideSteps(
                        guide.Step_By_Step_Process,
                      );
                      const totalSteps = steps.length;
                      const completedCount = isHydrated
                        ? getCompletedSteps(guide.Guide_ID, totalSteps).length
                        : 0;
                      const isDone =
                        totalSteps > 0 && completedCount === totalSteps;

                      return (
                        <button
                          key={guide.Guide_ID}
                          type="button"
                          onClick={() =>
                            onOpenRecord({ kind: "guide", record: guide })
                          }
                          className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-2xs transition hover:border-gold hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <CategoryPill tone="gold">
                                {guide.Category}
                              </CategoryPill>
                              {isDone ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                  <CheckCircle2
                                    className="h-3 w-3 text-emerald-600"
                                    aria-hidden="true"
                                  />
                                  Done
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-slate-400">
                                  {isNumbered || totalSteps > 1
                                    ? `${totalSteps} steps`
                                    : "Quick guide"}
                                </span>
                              )}
                            </div>

                            <h4 className="mt-2.5 text-sm font-extrabold leading-snug text-navy group-hover:text-navy-light">
                              {guide.Task_Title}
                            </h4>

                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
                              <MapPin
                                className="h-3.5 w-3.5 shrink-0 text-navy"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {guide.Office_Or_Room}
                              </span>
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                            <span className="truncate font-semibold text-slate-500">
                              {matchReason}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-navy">
                              <span>Open</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-gold"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
