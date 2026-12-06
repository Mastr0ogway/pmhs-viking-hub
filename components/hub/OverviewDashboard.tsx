"use client";

import {
  ArrowRight,
  CheckCircle2,
  Compass,
  GraduationCap,
  MapPin,
  Users,
} from "lucide-react";
import { CategoryPill } from "@/components/hub/ui/CategoryPill";
import { KeyDatesSection } from "@/components/hub/ui/KeyDatesSection";
import { parseGuideSteps, tallyByField } from "@/lib/format";
import { useGuideProgress } from "@/lib/guide-progress";
import type { HubRecordRef, HubView } from "@/lib/hub-records";
import type { PathfinderTopicSlug } from "@/lib/pathfinder";
import type {
  AcademicPathwayRecord,
  AthleticsRecord,
  ClubRecord,
  KeyDateRecord,
  StudentActionGuideRecord,
} from "@/types/hub";

interface OverviewDashboardProps {
  clubs: readonly ClubRecord[];
  athletics: readonly AthleticsRecord[];
  pathways: readonly AcademicPathwayRecord[];
  guides: readonly StudentActionGuideRecord[];
  keyDates: readonly KeyDateRecord[];
  studyVaultCount: number;
  fetchedAt: string;
  onSelectView: (view: HubView) => void;
  onOpenPathfinder: (topicSlug?: PathfinderTopicSlug) => void;
  onOpenAthletics: () => void;
  onOpenStudyVault: () => void;
  onSelectClubCategory: (category: string) => void;
  onSelectPathwayTrack: (track: string) => void;
  onSelectGuideCategory: (category: string) => void;
  onOpenRecord: (ref: HubRecordRef) => void;
}

const MAX_PILLAR_HIGHLIGHTS = 3;

const OVERVIEW_PATHFINDER_TOPICS: ReadonlyArray<{
  slug: PathfinderTopicSlug;
  label: string;
}> = [
  { slug: "engineering", label: "Engineering" },
  { slug: "medicine", label: "Medicine" },
  { slug: "business", label: "Business" },
  { slug: "computer-science", label: "Computer Science" },
  { slug: "arts-media", label: "Arts & Media" },
];

export function OverviewDashboard({
  clubs,
  athletics,
  pathways,
  guides,
  keyDates,
  studyVaultCount,
  fetchedAt,
  onSelectView,
  onOpenPathfinder,
  onOpenAthletics,
  onOpenStudyVault,
  onSelectClubCategory,
  onSelectPathwayTrack,
  onSelectGuideCategory,
  onOpenRecord,
}: OverviewDashboardProps) {
  const clubCategories = tallyByField(clubs, (c) => c.Category);
  const pathwayTracks = tallyByField(pathways, (p) => p.Track_Type);
  const guideCategories = tallyByField(guides, (g) => g.Category);
  const { getCompletedSteps, isHydrated } = useGuideProgress();

  const topClubCategories = clubCategories.slice(0, 2);
  const remainingClubCategories = Math.max(
    0,
    clubCategories.length - topClubCategories.length,
  );

  const topPathwayTracks = pathwayTracks.slice(0, 2);
  const remainingPathwayTracks = Math.max(
    0,
    pathwayTracks.length - topPathwayTracks.length,
  );

  const topGuideCategories = guideCategories.slice(0, MAX_PILLAR_HIGHLIGHTS);
  const remainingGuideCategories = Math.max(
    0,
    guideCategories.length - topGuideCategories.length,
  );

  return (
    <div className="space-y-8">
      {/* Zone 1: Three Balanced Primary Pillar Cards */}
      <section aria-label="Explore Viking Hub Sections">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Pillar 1: Clubs & Sports */}
          <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-md sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-2xs transition group-hover:bg-navy-light">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-extrabold tracking-tight text-navy sm:text-lg">
                    Clubs &amp; Sports
                  </h2>
                </div>

                <span className="inline-flex shrink-0 items-center rounded-full border border-gold/50 bg-gold-light px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-navy-dark">
                  {clubs.length} clubs · {athletics.length} sports
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Browse student clubs, competition teams, ensembles, and Fall,
                Winter &amp; Spring PMHS athletic programs.
              </p>

              {/* Up to 3 concise clickable highlight tags (2 top club categories + PMHS Athletics) */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {topClubCategories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onSelectClubCategory(cat.name)}
                    className="inline-flex min-h-[30px] items-center rounded-lg border border-slate-200/90 bg-surface px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-gold hover:bg-gold-light hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {cat.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onOpenAthletics}
                  className="inline-flex min-h-[30px] items-center rounded-lg border border-gold/60 bg-gold-light px-2.5 py-1 text-xs font-bold text-navy-dark transition hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  PMHS Athletics
                </button>
                {remainingClubCategories > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectView("clubs")}
                    className="inline-flex min-h-[30px] items-center px-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    +{remainingClubCategories} more
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onSelectView("clubs")}
                className="inline-flex min-h-[40px] w-full items-center justify-between rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>Explore Clubs &amp; Sports</span>
                <ArrowRight
                  className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </article>

          {/* Pillar 2: Academic Pathways */}
          <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-md sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-2xs transition group-hover:bg-navy-light">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-extrabold tracking-tight text-navy sm:text-lg">
                    Academic Pathways
                  </h2>
                </div>

                <span className="inline-flex shrink-0 items-center rounded-full border border-gold/50 bg-gold-light px-2.5 py-0.5 font-mono text-xs font-extrabold text-navy-dark">
                  {pathways.length} pathways
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Explore course acceleration, 4-year course planning, EMCC /
                BOCES career tracks, and{" "}
                {studyVaultCount} moderated study resources.
              </p>

              {/* Up to 3 concise clickable highlight tags (top 2 tracks + Study Vault) */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {topPathwayTracks.map((track) => (
                  <button
                    key={track.name}
                    type="button"
                    onClick={() => onSelectPathwayTrack(track.name)}
                    className="inline-flex min-h-[30px] items-center rounded-lg border border-slate-200/90 bg-surface px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-gold hover:bg-gold-light hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {track.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onOpenStudyVault}
                  className="inline-flex min-h-[30px] items-center rounded-lg border border-gold/60 bg-gold-light px-2.5 py-1 text-xs font-bold text-navy-dark transition hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  Study Vault
                </button>
                {remainingPathwayTracks > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectView("pathways")}
                    className="inline-flex min-h-[30px] items-center px-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    +{remainingPathwayTracks} more
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onSelectView("pathways")}
                className="inline-flex min-h-[40px] w-full items-center justify-between rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>Explore Academics</span>
                <ArrowRight
                  className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </article>

          {/* Pillar 3: "How Do I...?" Guides */}
          <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-md sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-2xs transition group-hover:bg-navy-light">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-extrabold tracking-tight text-navy sm:text-lg">
                    &ldquo;How Do I...?&rdquo; Guides
                  </h2>
                </div>

                <span className="inline-flex shrink-0 items-center rounded-full border border-gold/50 bg-gold-light px-2.5 py-0.5 font-mono text-xs font-extrabold text-navy-dark">
                  {guides.length} guides
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Follow interactive checklists for working papers, community
                service hours, college transcripts, and counseling support.
              </p>

              {/* Up to 3 concise clickable highlight tags */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {topGuideCategories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onSelectGuideCategory(cat.name)}
                    className="inline-flex min-h-[30px] items-center rounded-lg border border-slate-200/90 bg-surface px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-gold hover:bg-gold-light hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {cat.name}
                  </button>
                ))}
                {remainingGuideCategories > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectView("guides")}
                    className="inline-flex min-h-[30px] items-center px-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    +{remainingGuideCategories} more
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onSelectView("guides")}
                className="inline-flex min-h-[40px] w-full items-center justify-between rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>Explore Guides</span>
                <ArrowRight
                  className="h-4 w-4 text-gold transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Pathfinder Discovery Strip (Between Zone 1 & Zone 2) */}
      <section
        aria-label="Find Your Path Interest Explorer"
        className="rounded-2xl border border-navy/15 bg-navy px-5 py-4 text-white shadow-sm sm:px-6 sm:py-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-navy-dark text-gold">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-white sm:text-base">
                Not sure where to start?
              </h2>
              <p className="mt-0.5 text-xs text-slate-200 sm:text-sm">
                Explore PMHS clubs, courses, and EMCC programs by your interests
                &amp; career goals.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {OVERVIEW_PATHFINDER_TOPICS.map((topic) => (
              <button
                key={topic.slug}
                type="button"
                onClick={() => onOpenPathfinder(topic.slug)}
                className="inline-flex min-h-[34px] items-center rounded-full border border-gold/35 bg-navy-dark/75 px-3 py-1 text-xs font-semibold text-white transition hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {topic.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => onOpenPathfinder()}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-gold px-3.5 py-1.5 text-xs font-extrabold text-navy-dark shadow-2xs transition hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Open Pathfinder</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 2026–2027 Breaks, Exams & Seasonal Key Dates */}
      <KeyDatesSection
        records={keyDates}
        fetchedAt={fetchedAt}
        onOpenRecord={onOpenRecord}
      />

      {/* Zone 2: Most Common Tasks — Clean 2-Column Desktop / Stacked Mobile Grid */}
      <section
        aria-label="Most Common Student and Family Tasks"
        className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-7"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-navy sm:text-xl">
              Most Common Tasks
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Select any task to open the exact room number, staff contact,
              deadlines, and interactive checklist.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectView("guides")}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-xl border border-navy/15 bg-surface px-3.5 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:self-auto"
          >
            <span>All {guides.length} guides</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {guides.map((guide) => {
            const { steps, isNumbered } = parseGuideSteps(
              guide.Step_By_Step_Process,
            );
            const totalSteps = steps.length;
            const completedCount = isHydrated
              ? getCompletedSteps(guide.Guide_ID, totalSteps).length
              : 0;
            const isAllCompleted =
              totalSteps > 0 && completedCount === totalSteps;
            const hasStarted = completedCount > 0 && !isAllCompleted;

            return (
              <button
                key={guide.Guide_ID}
                type="button"
                onClick={() => onOpenRecord({ kind: "guide", record: guide })}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-surface/60 p-4 text-left transition duration-150 hover:border-gold hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryPill tone="gold">{guide.Category}</CategoryPill>

                    {isAllCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800">
                        <CheckCircle2
                          className="h-3 w-3 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span>Completed ✓</span>
                      </span>
                    ) : hasStarted ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold-light px-2 py-0.5 text-[11px] font-extrabold text-navy-dark">
                        <CheckCircle2
                          className="h-3 w-3 text-navy"
                          aria-hidden="true"
                        />
                        <span>
                          {completedCount}/{totalSteps} steps done
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500">
                        {isNumbered || totalSteps > 1
                          ? `${totalSteps} steps`
                          : "Quick guide"}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-extrabold leading-snug text-navy group-hover:text-navy-light sm:text-base">
                    {guide.Task_Title}
                  </h3>

                  <p className="flex items-center gap-1.5 text-xs text-slate-600">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-navy"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">
                      {guide.Office_Or_Room}
                    </span>
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy transition group-hover:border-gold group-hover:bg-navy group-hover:text-gold"
                >
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
