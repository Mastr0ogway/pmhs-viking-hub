"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { CategoryPill } from "@/components/hub/ui/CategoryPill";
import {
  isCombinedSchoolScope,
  parseLevelsOffered,
  tallyByField,
} from "@/lib/format";
import {
  isAthleticsRegistrationGuide,
  type HubRecordRef,
} from "@/lib/hub-records";
import type { AthleticsRecord, StudentActionGuideRecord } from "@/types/hub";

interface AthleticsViewProps {
  records: readonly AthleticsRecord[];
  guides: readonly StudentActionGuideRecord[];
  onOpenRecord: (ref: HubRecordRef) => void;
  onOpenSearch: (initialQuery?: string) => void;
}

const SEASON_ORDER: Record<string, number> = {
  fall: 0,
  winter: 1,
  spring: 2,
};

function getSeasonSortRank(season: string): number {
  const rank = SEASON_ORDER[season.trim().toLowerCase()];
  return typeof rank === "number" ? rank : 99;
}

function getShortScopeLabel(scope: string): string {
  if (isCombinedSchoolScope(scope)) {
    return "Pittsford Combined";
  }
  if (/^mendon$/i.test(scope.trim())) {
    return "Mendon Only";
  }
  return scope;
}

export function AthleticsView({
  records,
  guides,
  onOpenRecord,
  onOpenSearch,
}: AthleticsViewProps) {
  const [selectedSeason, setSelectedSeason] = useState<string>("ALL");
  const [selectedScope, setSelectedScope] = useState<string>("ALL");
  const [filterQuery, setFilterQuery] = useState<string>("");

  const athleticsGuide = useMemo(
    () => guides.find(isAthleticsRegistrationGuide) ?? null,
    [guides],
  );

  const seasons = useMemo(
    () =>
      tallyByField(records, (s) => s.Season).sort(
        (a, b) =>
          getSeasonSortRank(a.name) - getSeasonSortRank(b.name) ||
          a.name.localeCompare(b.name),
      ),
    [records],
  );

  const scopes = useMemo(
    () =>
      tallyByField(records, (s) => s.School_Scope).sort((a, b) => {
        const aCombined = isCombinedSchoolScope(a.name) ? 1 : 0;
        const bCombined = isCombinedSchoolScope(b.name) ? 1 : 0;
        return aCombined - bCombined || a.name.localeCompare(b.name);
      }),
    [records],
  );

  const activeSeason = useMemo(() => {
    if (selectedSeason === "ALL") return "ALL";
    return seasons.some((s) => s.name === selectedSeason)
      ? selectedSeason
      : "ALL";
  }, [selectedSeason, seasons]);

  const activeScope = useMemo(() => {
    if (selectedScope === "ALL") return "ALL";
    return scopes.some((s) => s.name === selectedScope) ? selectedScope : "ALL";
  }, [selectedScope, scopes]);

  const normalizedQuery = filterQuery.trim().toLowerCase();
  const hasActiveFilter =
    activeSeason !== "ALL" ||
    activeScope !== "ALL" ||
    normalizedQuery.length > 0;

  const filteredSports = useMemo(() => {
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

    return records
      .filter((sport) => {
        const season = sport.Season.trim() || "Other";
        const scope = sport.School_Scope.trim() || "Mendon";

        if (activeSeason !== "ALL" && season !== activeSeason) {
          return false;
        }
        if (activeScope !== "ALL" && scope !== activeScope) {
          return false;
        }

        if (tokens.length === 0) {
          return true;
        }

        const searchableBlob = [
          sport.Sport_ID,
          sport.Sport_Name,
          sport.Season,
          sport.School_Scope,
          sport.Levels_Offered,
          sport.Tryout_And_Eligibility,
          sport.Schedule_And_Info,
        ]
          .join(" ")
          .toLowerCase();

        return tokens.every((token) => searchableBlob.includes(token));
      })
      .sort(
        (a, b) =>
          getSeasonSortRank(a.Season) - getSeasonSortRank(b.Season) ||
          a.Sport_Name.localeCompare(b.Sport_Name),
      );
  }, [records, activeSeason, activeScope, normalizedQuery]);

  const groupedBySeason = useMemo(() => {
    const map = new Map<string, AthleticsRecord[]>();
    for (const sport of filteredSports) {
      const season = sport.Season.trim() || "Other";
      const list = map.get(season) ?? [];
      list.push(sport);
      map.set(season, list);
    }

    return seasons
      .filter((s) => map.has(s.name))
      .map((s) => ({
        season: s.name,
        sports: map.get(s.name) ?? [],
      }));
  }, [filteredSports, seasons]);

  function handleResetFilters() {
    setSelectedSeason("ALL");
    setSelectedScope("ALL");
    setFilterQuery("");
  }

  return (
    <div className="space-y-6">
      {/* Top Featured Callout Card: How Tryouts, Clearance & Placement Work */}
      <section
        aria-label="How Athletics Tryouts, Clearance, and Placement Work"
        className="relative overflow-hidden rounded-2xl border-2 border-gold bg-gradient-to-br from-gold-light/65 via-white to-white p-5 shadow-md sm:p-6"
      >
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 h-1.5 w-full bg-gradient-to-r from-navy via-gold to-navy"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-gold shadow-2xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Student-Athlete &amp; Family Quick Guide</span>
            </div>
            <h2 className="mt-2.5 text-lg font-extrabold tracking-tight text-navy sm:text-xl">
              How Tryouts, Clearance &amp; Varsity/JV Placement Work
            </h2>
          </div>

          {athleticsGuide && (
            <button
              type="button"
              onClick={() =>
                onOpenRecord({ kind: "guide", record: athleticsGuide })
              }
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ClipboardCheck
                className="h-4 w-4 text-gold"
                aria-hidden="true"
              />
              <span>Open Athletics Registration Checklist</span>
              <ArrowRight className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-gold/50 bg-white/90 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-navy">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-navy font-mono text-[10px] font-extrabold text-gold">
                1
              </span>
              <span>Sports Physical &amp; Online Registration</span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Every athlete needs a valid NYS physical (within 12 months),
              online PCSD Athletics registration (~30 days before season start),
              and MHS nurse clearance before Day 1 of tryouts.
            </p>
          </div>

          <div className="rounded-xl border border-gold/50 bg-white/90 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-navy">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-navy font-mono text-[10px] font-extrabold text-gold">
                2
              </span>
              <span>Tryout Windows by Season</span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              <strong className="font-bold text-navy">Fall:</strong> mid-August
              · <strong className="font-bold text-navy">Winter:</strong>{" "}
              mid-November ·{" "}
              <strong className="font-bold text-navy">Spring:</strong>{" "}
              mid-March. Attend all scheduled evaluation sessions for your team.
            </p>
          </div>

          <div className="rounded-xl border border-gold/50 bg-white/90 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-navy">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-navy font-mono text-[10px] font-extrabold text-gold">
                3
              </span>
              <span>Varsity, JV &amp; Combined Teams</span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Coaches evaluate skill, fitness, and roster fit for Varsity, JV,
              and Freshman/Modified placement. Several sports compete as{" "}
              <strong className="font-bold text-navy">
                Pittsford Combined (Mendon + Sutherland)
              </strong>{" "}
              Panthers teams.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Control Bar */}
      <section
        aria-label="Athletics Filters and Search"
        className="sticky top-16 z-20 space-y-3.5 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm backdrop-blur-md"
      >
        {/* Season Filter Pills */}
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Filter by Season
          </p>
          <div
            role="tablist"
            aria-label="Filter sports by season"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSeason === "ALL"}
              onClick={() => setSelectedSeason("ALL")}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                activeSeason === "ALL"
                  ? "border-navy bg-navy text-white shadow-xs"
                  : "border-slate-200 bg-surface text-navy hover:border-gold hover:bg-gold-light"
              }`}
            >
              <span>All Seasons</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-extrabold ${
                  activeSeason === "ALL"
                    ? "bg-gold text-navy-dark"
                    : "bg-navy/10 text-navy"
                }`}
              >
                {records.length}
              </span>
            </button>

            {seasons.map((season) => {
              const isSelected = activeSeason === season.name;
              return (
                <button
                  key={season.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    setSelectedSeason(isSelected ? "ALL" : season.name)
                  }
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "border-navy bg-navy text-white shadow-xs"
                      : "border-slate-200 bg-surface text-navy hover:border-gold hover:bg-gold-light"
                  }`}
                >
                  <span>{season.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-extrabold ${
                      isSelected
                        ? "bg-gold text-navy-dark"
                        : "bg-navy/10 text-navy"
                    }`}
                  >
                    {season.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* School Scope Pills + Instant Search */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter sports by school scope"
            className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === "ALL"}
              onClick={() => setSelectedScope("ALL")}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                activeScope === "ALL"
                  ? "border-navy bg-navy text-white"
                  : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
              }`}
            >
              <span>All Teams</span>
            </button>

            {scopes.map((scope) => {
              const isSelected = activeScope === scope.name;
              const shortLabel = getShortScopeLabel(scope.name);
              return (
                <button
                  key={scope.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    setSelectedScope(isSelected ? "ALL" : scope.name)
                  }
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "border-navy bg-navy text-white"
                      : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
                  }`}
                >
                  <span>{shortLabel}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                      isSelected
                        ? "bg-gold text-navy-dark"
                        : "bg-navy/10 text-navy"
                    }`}
                  >
                    {scope.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter sports by team, season, level, or tryout info..."
              aria-label="Filter sports by team, season, level, or tryout info"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-surface py-2 pr-10 pl-10 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-sm"
            />
            {filterQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setFilterQuery("")}
                aria-label="Clear athletics search filter"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Live Counter & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-600">
            <span className="font-semibold text-navy">
              Showing {filteredSports.length} of {records.length} sports
            </span>
            {activeSeason !== "ALL" && (
              <span className="rounded-full border border-gold/50 bg-gold-light px-2.5 py-0.5 font-semibold text-navy-dark">
                Season: {activeSeason}
              </span>
            )}
            {activeScope !== "ALL" && (
              <span className="rounded-full border border-navy/15 bg-surface px-2.5 py-0.5 font-semibold text-navy">
                Scope: {getShortScopeLabel(activeScope)}
              </span>
            )}
            {normalizedQuery.length > 0 && (
              <span className="rounded-full border border-navy/15 bg-surface px-2.5 py-0.5 font-semibold text-navy">
                Filter: &ldquo;{filterQuery.trim()}&rdquo;
              </span>
            )}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-navy/15 bg-surface px-3 py-1 font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Zero-Results Empty State */}
      {filteredSports.length === 0 && (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-2xs sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/10 text-navy">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-navy">
            No athletics teams match your current filter
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            Reset the season or scope filters to browse all {records.length}{" "}
            PMHS Fall, Winter, and Spring sports, or search across the entire
            Viking Hub.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Show All {records.length} Sports</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSearch(filterQuery.trim())}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-gold/60 bg-gold-light px-4 py-2.5 text-xs font-bold text-navy-dark transition hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <Sparkles className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
              <span>Open Global Search (⌘K)</span>
            </button>
          </div>
        </div>
      )}

      {/* Sport Cards Grouped by Season (Fall -> Winter -> Spring) */}
      {filteredSports.length > 0 && (
        <div className="space-y-9">
          {groupedBySeason.map((group) => (
            <section key={group.season} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2.5">
                  <Calendar
                    className="h-4 w-4 text-gold"
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-extrabold tracking-tight text-navy">
                    {group.season} Athletics
                  </h3>
                  <span className="rounded-full border border-gold/50 bg-gold-light px-2.5 py-0.5 font-mono text-xs font-bold text-navy-dark">
                    {group.sports.length}
                  </span>
                </div>
              </div>

              <motion.div
                layout
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {group.sports.map((sport) => {
                  const levels = parseLevelsOffered(sport.Levels_Offered);
                  const isCombined = isCombinedSchoolScope(sport.School_Scope);

                  return (
                    <motion.button
                      layout
                      key={sport.Sport_ID}
                      type="button"
                      onClick={() =>
                        onOpenRecord({ kind: "athletics", record: sport })
                      }
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <CategoryPill tone="navy">
                              {sport.Season}
                            </CategoryPill>
                            <span
                              className={
                                isCombined
                                  ? "inline-flex items-center gap-1 rounded-full border border-gold/60 bg-gold-light px-2.5 py-0.5 text-[11px] font-bold text-navy-dark"
                                  : "inline-flex items-center gap-1 rounded-full border border-slate-200 bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                              }
                            >
                              {isCombined ? (
                                <Users
                                  className="h-3 w-3 text-navy"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Shield
                                  className="h-3 w-3 text-navy"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{getShortScopeLabel(sport.School_Scope)}</span>
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-semibold text-slate-400">
                            {sport.Sport_ID}
                          </span>
                        </div>

                        <h4 className="mt-3 text-base font-extrabold leading-snug text-navy group-hover:text-navy-light">
                          {sport.Sport_Name}
                        </h4>

                        {/* Levels Offered Pills */}
                        {levels.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {levels.map((level) => (
                              <span
                                key={level}
                                className={
                                  /^varsity$/i.test(level)
                                    ? "rounded-md bg-navy/10 px-2 py-0.5 text-[11px] font-extrabold text-navy"
                                    : "rounded-md border border-slate-200 bg-surface px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                                }
                              >
                                {level}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {sport.Tryout_And_Eligibility}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-gold"
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium">
                            Tryout &amp; schedule details
                          </span>
                        </span>

                        <span className="inline-flex shrink-0 items-center gap-1 font-bold text-navy">
                          <span>Details</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
