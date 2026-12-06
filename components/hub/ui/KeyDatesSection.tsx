"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import {
  daysBetweenYmd,
  getEasternDateYmd,
  isKeyDateActiveNow,
  isKeyDateUpcomingOrActive,
  isSafeHttpUrl,
  parseYmdDateParts,
  tallyByField,
} from "@/lib/format";
import type { HubRecordRef } from "@/lib/hub-records";
import type { KeyDateRecord } from "@/types/hub";

interface KeyDatesSectionProps {
  records: readonly KeyDateRecord[];
  fetchedAt: string;
  onOpenRecord: (ref: HubRecordRef) => void;
}

const DEFAULT_UPCOMING_LIMIT = 6;
const PCSD_CALENDAR_URL = "https://www.pittsfordschools.org/calendars";
const MHS_SITE_URL = "https://mhs.pittsfordschools.org";

type DateScopeMode = "upcoming" | "full-year";

function isBreakCategory(category: string): boolean {
  return /\b(break|no school|holiday|recess)\b/i.test(category);
}

function isExamCategory(category: string): boolean {
  return /\b(exam|grading|regents|ap)\b/i.test(category);
}

function formatCountdownLabel(daysUntil: number | null): string | null {
  if (daysUntil === null) return null;
  if (daysUntil === 0) return "Starts today";
  if (daysUntil === 1) return "Tomorrow";
  if (daysUntil > 1) return `in ${daysUntil} days`;
  return null;
}

export function KeyDatesSection({
  records,
  fetchedAt,
  onOpenRecord,
}: KeyDatesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [scopeMode, setScopeMode] = useState<DateScopeMode>("upcoming");
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  const referenceYmd = useMemo(
    () => getEasternDateYmd(fetchedAt),
    [fetchedAt],
  );

  const sortedRecords = useMemo(
    () =>
      [...records].sort(
        (a, b) =>
          a.Start_Date.localeCompare(b.Start_Date) ||
          a.End_Date.localeCompare(b.End_Date) ||
          a.Title.localeCompare(b.Title),
      ),
    [records],
  );

  const categories = useMemo(
    () => tallyByField(sortedRecords, (item) => item.Category),
    [sortedRecords],
  );

  const activeCategory = useMemo(() => {
    if (selectedCategory === "ALL") return "ALL";
    return categories.some((c) => c.name === selectedCategory)
      ? selectedCategory
      : "ALL";
  }, [categories, selectedCategory]);

  const activeNowEvents = useMemo(
    () =>
      sortedRecords.filter((item) => isKeyDateActiveNow(item, referenceYmd)),
    [sortedRecords, referenceYmd],
  );

  const nextBreakEvent = useMemo(
    () =>
      sortedRecords.find(
        (item) =>
          isBreakCategory(item.Category) &&
          isKeyDateUpcomingOrActive(item, referenceYmd),
      ) ?? null,
    [sortedRecords, referenceYmd],
  );

  const filteredByScope = useMemo(() => {
    const byCategory =
      activeCategory === "ALL"
        ? sortedRecords
        : sortedRecords.filter(
            (item) => (item.Category.trim() || "Uncategorized") === activeCategory,
          );

    if (scopeMode === "full-year") {
      return byCategory;
    }

    return byCategory.filter((item) =>
      isKeyDateUpcomingOrActive(item, referenceYmd),
    );
  }, [sortedRecords, activeCategory, scopeMode, referenceYmd]);

  const visibleEvents = useMemo(() => {
    if (scopeMode === "full-year" || showAllUpcoming) {
      return filteredByScope;
    }
    return filteredByScope.slice(0, DEFAULT_UPCOMING_LIMIT);
  }, [filteredByScope, scopeMode, showAllUpcoming]);

  const hiddenUpcomingCount = Math.max(
    0,
    filteredByScope.length - visibleEvents.length,
  );

  const nextBreakDays = nextBreakEvent
    ? daysBetweenYmd(referenceYmd, nextBreakEvent.Start_Date)
    : null;
  const nextBreakIsActive = nextBreakEvent
    ? isKeyDateActiveNow(nextBreakEvent, referenceYmd)
    : false;
  const nextBreakCountdown = nextBreakIsActive
    ? "Happening now"
    : formatCountdownLabel(nextBreakDays);

  const primaryActiveNonBreak = activeNowEvents.find(
    (e) => e.Event_ID !== nextBreakEvent?.Event_ID,
  );

  return (
    <section
      id="key-dates-section"
      aria-label="2026–2027 Breaks, Exams and Key Dates"
      className="scroll-mt-24 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-7"
    >
      {/* Header Row + Quick External Calendar Links */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold-light px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-navy-dark">
            <Calendar className="h-3 w-3 text-navy" aria-hidden="true" />
            <span>2026–2027 PCSD School Year</span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold tracking-tight text-navy sm:text-xl">
            Breaks, Exams &amp; Key Seasonal Dates
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            District recesses, Regents &amp; AP exam periods, course selection,
            and sports registration milestones—synced live from our calendar tab.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSafeHttpUrl(PCSD_CALENDAR_URL) && (
            <a
              href={PCSD_CALENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-navy/15 bg-surface px-3 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span>Official PCSD Calendar</span>
              <ExternalLink className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
            </a>
          )}
          {isSafeHttpUrl(MHS_SITE_URL) && (
            <a
              href={MHS_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-navy/15 bg-surface px-3 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span>MHS Site &amp; Bell Schedule</span>
              <ExternalLink className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Automatic Hydration-Safe "Next Up / Happening Now" Status Strip */}
      {(nextBreakEvent || primaryActiveNonBreak) && (
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          {primaryActiveNonBreak && (
            <button
              type="button"
              onClick={() =>
                onOpenRecord({
                  kind: "keyDate",
                  record: primaryActiveNonBreak,
                })
              }
              className="group flex flex-1 items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/90 px-4 py-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Happening Now</span>
                </span>
                <p className="truncate text-xs font-extrabold text-emerald-950 sm:text-sm">
                  {primaryActiveNonBreak.Title} ·{" "}
                  <span className="font-semibold text-emerald-800">
                    {primaryActiveNonBreak.Display_Date}
                  </span>
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-emerald-700 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}

          {nextBreakEvent && (
            <button
              type="button"
              onClick={() =>
                onOpenRecord({ kind: "keyDate", record: nextBreakEvent })
              }
              className="group flex flex-1 items-center justify-between gap-3 rounded-2xl border border-gold/60 bg-gold-light/70 px-4 py-3 text-left transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-navy px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-gold">
                  <CalendarClock className="h-3 w-3" aria-hidden="true" />
                  <span>{nextBreakIsActive ? "Active Break" : "Next Break"}</span>
                </span>
                <p className="text-xs font-extrabold text-navy-dark sm:text-sm">
                  {nextBreakEvent.Title}{" "}
                  <span className="font-semibold text-slate-700">
                    · {nextBreakEvent.Display_Date}
                  </span>
                </p>
                {nextBreakCountdown && (
                  <span className="rounded-full border border-navy/15 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-navy">
                    {nextBreakCountdown}
                  </span>
                )}
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-navy transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      )}

      {/* Filter Pills + Upcoming / Full 2026-2027 Year Toggle */}
      <div className="mt-4 flex flex-col gap-3 border-y border-slate-100 py-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter key dates by category"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "ALL"}
            onClick={() => setSelectedCategory("ALL")}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              activeCategory === "ALL"
                ? "border-navy bg-navy text-white"
                : "border-slate-200 bg-surface text-navy hover:border-gold hover:bg-gold-light"
            }`}
          >
            <span>All</span>
            <span
              className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                activeCategory === "ALL"
                  ? "bg-gold text-navy-dark"
                  : "bg-navy/10 text-navy"
              }`}
            >
              {sortedRecords.length}
            </span>
          </button>

          {categories.map((cat) => {
            const isSelected = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() =>
                  setSelectedCategory(isSelected ? "ALL" : cat.name)
                }
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isSelected
                    ? "border-navy bg-navy text-white"
                    : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                    isSelected
                      ? "bg-gold text-navy-dark"
                      : "bg-navy/10 text-navy"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Upcoming vs. Full Year Segmented Toggle */}
        <div
          role="group"
          aria-label="Date range scope"
          className="inline-flex min-h-[38px] self-start rounded-xl border border-slate-200 bg-surface p-0.5 lg:self-auto"
        >
          <button
            type="button"
            aria-pressed={scopeMode === "upcoming"}
            onClick={() => setScopeMode("upcoming")}
            className={`min-h-[32px] rounded-lg px-3 py-1 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              scopeMode === "upcoming"
                ? "bg-navy text-gold shadow-2xs"
                : "text-slate-600 hover:text-navy"
            }`}
          >
            Upcoming
          </button>
          <button
            type="button"
            aria-pressed={scopeMode === "full-year"}
            onClick={() => setScopeMode("full-year")}
            className={`min-h-[32px] rounded-lg px-3 py-1 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              scopeMode === "full-year"
                ? "bg-navy text-gold shadow-2xs"
                : "text-slate-600 hover:text-navy"
            }`}
          >
            Full 2026–2027 Year
          </button>
        </div>
      </div>

      {/* Empty State when all dates in selected filter are past */}
      {visibleEvents.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-surface p-6 text-center">
          <p className="text-sm font-extrabold text-navy">
            No upcoming dates remaining in this filter
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Switch to the full 2026–2027 year view to review all school-year
            breaks, exam periods, and seasonal milestones.
          </p>
          <button
            type="button"
            onClick={() => {
              setScopeMode("full-year");
              setSelectedCategory("ALL");
            }}
            className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-navy px-4 py-1.5 text-xs font-bold text-white transition hover:bg-navy-light"
          >
            <span>View Full 2026–2027 Year</span>
          </button>
        </div>
      ) : (
        <>
          {/* Scannable Date Cards Grid */}
          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {visibleEvents.map((event) => {
              const dateParts = parseYmdDateParts(event.Start_Date);
              const isActive = isKeyDateActiveNow(event, referenceYmd);
              const isPast = !isKeyDateUpcomingOrActive(event, referenceYmd);
              const isBreak = isBreakCategory(event.Category);
              const isExam = isExamCategory(event.Category);

              return (
                <button
                  key={event.Event_ID}
                  type="button"
                  onClick={() => onOpenRecord({ kind: "keyDate", record: event })}
                  className={`group flex items-start gap-3.5 rounded-2xl border p-4 text-left transition duration-150 hover:border-gold hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isActive
                      ? "border-emerald-300 bg-emerald-50/40"
                      : isPast
                        ? "border-slate-200/80 bg-surface/40 opacity-80"
                        : "border-slate-200/90 bg-surface/60"
                  }`}
                >
                  {/* Compact Mendon Navy Month/Day Badge */}
                  <div
                    aria-hidden="true"
                    className={`flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl border text-center shadow-2xs ${
                      isBreak
                        ? "border-navy bg-navy text-white"
                        : "border-navy/20 bg-white text-navy"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider ${
                        isBreak ? "text-gold" : "text-slate-500"
                      }`}
                    >
                      {dateParts?.monthShort ?? "DATE"}
                    </span>
                    <span className="font-mono text-lg leading-none font-extrabold">
                      {dateParts ? dateParts.day : "—"}
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={
                          isBreak
                            ? "inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800"
                            : isExam
                              ? "inline-flex items-center rounded-full bg-navy px-2 py-0.5 text-[10px] font-extrabold text-gold"
                              : "inline-flex items-center rounded-full border border-gold/60 bg-gold-light px-2 py-0.5 text-[10px] font-extrabold text-navy-dark"
                        }
                      >
                        {event.Category}
                      </span>

                      {isActive && (
                        <span className="inline-flex items-center rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          Active Now
                        </span>
                      )}

                      {isPast && (
                        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500">
                          Past
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-extrabold leading-snug text-navy group-hover:text-navy-light">
                      {event.Title}
                    </h3>

                    <p className="text-xs font-bold text-slate-700">
                      {event.Display_Date}
                    </p>

                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {event.Details}
                    </p>
                  </div>

                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-navy"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Expand / Collapse Remaining Upcoming Items (Option A) */}
          {scopeMode === "upcoming" &&
            filteredByScope.length > DEFAULT_UPCOMING_LIMIT && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllUpcoming((prev) => !prev)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-navy/15 bg-surface px-4 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {showAllUpcoming ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Show first {DEFAULT_UPCOMING_LIMIT} upcoming</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Show all {filteredByScope.length} upcoming (+
                        {hiddenUpcomingCount} more)
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
        </>
      )}
    </section>
  );
}
