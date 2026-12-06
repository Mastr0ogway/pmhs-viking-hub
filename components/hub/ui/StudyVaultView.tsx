"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookMarked,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { CategoryPill } from "@/components/hub/ui/CategoryPill";
import { isSafeHttpUrl, tallyByField } from "@/lib/format";
import type { HubRecordRef } from "@/lib/hub-records";
import type { StudyResourceRecord } from "@/types/hub";

interface StudyVaultViewProps {
  records: readonly StudyResourceRecord[];
  onOpenRecord: (ref: HubRecordRef) => void;
  onOpenSearch: (initialQuery?: string) => void;
}

export function StudyVaultView({
  records,
  onOpenRecord,
  onOpenSearch,
}: StudyVaultViewProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [filterQuery, setFilterQuery] = useState<string>("");

  const departments = useMemo(
    () => tallyByField(records, (r) => r.Department),
    [records],
  );

  const resourceTypes = useMemo(
    () => tallyByField(records, (r) => r.Resource_Type),
    [records],
  );

  const activeDepartment = useMemo(() => {
    if (selectedDepartment === "ALL") return "ALL";
    return departments.some((d) => d.name === selectedDepartment)
      ? selectedDepartment
      : "ALL";
  }, [departments, selectedDepartment]);

  const activeType = useMemo(() => {
    if (selectedType === "ALL") return "ALL";
    return resourceTypes.some((t) => t.name === selectedType)
      ? selectedType
      : "ALL";
  }, [resourceTypes, selectedType]);

  const normalizedQuery = filterQuery.trim().toLowerCase();
  const hasActiveFilter =
    activeDepartment !== "ALL" ||
    activeType !== "ALL" ||
    normalizedQuery.length > 0;

  const filteredResources = useMemo(() => {
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

    return records.filter((item) => {
      const dept = item.Department.trim() || "General";
      const type = item.Resource_Type.trim() || "Study Resource";

      if (activeDepartment !== "ALL" && dept !== activeDepartment) {
        return false;
      }
      if (activeType !== "ALL" && type !== activeType) {
        return false;
      }

      if (tokens.length === 0) return true;

      const searchableBlob = [
        item.Resource_ID,
        item.Course_Name,
        item.Department,
        item.Resource_Title,
        item.Resource_Type,
        item.Student_Tips_And_Advice,
        item.Contributor_Role,
        item.Resource_URL,
      ]
        .join(" ")
        .toLowerCase();

      return tokens.every((token) => searchableBlob.includes(token));
    });
  }, [records, activeDepartment, activeType, normalizedQuery]);

  function handleResetFilters() {
    setSelectedDepartment("ALL");
    setSelectedType("ALL");
    setFilterQuery("");
  }

  return (
    <div className="space-y-6">
      {/* Calm Governance & Moderation Banner */}
      <section
        aria-label="Study Vault Moderation Policy"
        className="rounded-2xl border border-gold/60 bg-gold-light/55 p-4 sm:p-5"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-2xs">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-navy-dark">
              Advisor-Moderated Student Resource Library
            </p>
            <h2 className="mt-0.5 text-sm font-extrabold text-navy sm:text-base">
              Vetted Free Study Banks, Exam Prep &amp; Incoming-Student Advice
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-navy-dark/90 sm:text-sm">
              Every link and study tip below is recommended by upperclassmen and
              reviewed by faculty and NHS / CS Club advisors—focused strictly on
              vetted free study tools, Regents &amp; AP exam preparation, and
              constructive academic advice (no unmoderated public comments or
              teacher ratings).
            </p>
          </div>
        </div>
      </section>

      {/* Department, Resource Type & Search Filter Bar */}
      <section
        aria-label="Study Vault Filters"
        className="space-y-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
      >
        {/* Department Filter Pills */}
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Filter by Department
          </p>
          <div
            role="tablist"
            aria-label="Filter study resources by department"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeDepartment === "ALL"}
              onClick={() => setSelectedDepartment("ALL")}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                activeDepartment === "ALL"
                  ? "border-navy bg-navy text-white shadow-xs"
                  : "border-slate-200 bg-surface text-navy hover:border-gold hover:bg-gold-light"
              }`}
            >
              <span>All Departments</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-extrabold ${
                  activeDepartment === "ALL"
                    ? "bg-gold text-navy-dark"
                    : "bg-navy/10 text-navy"
                }`}
              >
                {records.length}
              </span>
            </button>

            {departments.map((dept) => {
              const isSelected = activeDepartment === dept.name;
              return (
                <button
                  key={dept.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    setSelectedDepartment(isSelected ? "ALL" : dept.name)
                  }
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "border-navy bg-navy text-white shadow-xs"
                      : "border-slate-200 bg-surface text-navy hover:border-gold hover:bg-gold-light"
                  }`}
                >
                  <span>{dept.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-extrabold ${
                      isSelected
                        ? "bg-gold text-navy-dark"
                        : "bg-navy/10 text-navy"
                    }`}
                  >
                    {dept.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resource Type Filter Pills */}
        <div className="border-t border-slate-100 pt-3">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Filter by Resource Type
          </p>
          <div
            role="tablist"
            aria-label="Filter study resources by type"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeType === "ALL"}
              onClick={() => setSelectedType("ALL")}
              className={`inline-flex min-h-[36px] shrink-0 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                activeType === "ALL"
                  ? "border-navy bg-navy text-white"
                  : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
              }`}
            >
              All Types
            </button>

            {resourceTypes.map((type) => {
              const isSelected = activeType === type.name;
              return (
                <button
                  key={type.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    setSelectedType(isSelected ? "ALL" : type.name)
                  }
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "border-navy bg-navy text-white"
                      : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
                  }`}
                >
                  <span>{type.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                      isSelected
                        ? "bg-gold text-navy-dark"
                        : "bg-navy/10 text-navy"
                    }`}
                  >
                    {type.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Instant Search Input */}
        <div className="border-t border-slate-100 pt-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search by AP course, Regents exam, topic, or study site (e.g. JMAP, Khan, AP Chemistry)..."
              aria-label="Search study vault resources"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-surface py-2 pr-10 pl-10 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-sm"
            />
            {filterQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setFilterQuery("")}
                aria-label="Clear study vault search"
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
              Showing {filteredResources.length} of {records.length} study
              resources
            </span>
            {activeDepartment !== "ALL" && (
              <span className="rounded-full border border-navy/15 bg-surface px-2.5 py-0.5 font-semibold text-navy">
                Dept: {activeDepartment}
              </span>
            )}
            {activeType !== "ALL" && (
              <span className="rounded-full border border-gold/50 bg-gold-light px-2.5 py-0.5 font-semibold text-navy-dark">
                Type: {activeType}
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

      {/* Zero-Results State */}
      {filteredResources.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-2xs sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/10 text-navy">
            <BookMarked className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-navy">
            No study resources match your current filter
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            Reset the filters to view all {records.length} moderated study
            resources, or search across the full Viking Hub.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Show All {records.length} Resources</span>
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
      ) : (
        /* Study Resource Cards Grid — semantic <article> with sibling <button> & <a> */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredResources.map((resource) => {
            const hasSafeUrl = isSafeHttpUrl(resource.Resource_URL);
            const isExamBank = /exam bank/i.test(resource.Resource_Type);

            return (
              <article
                key={resource.Resource_ID}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-gold hover:shadow-md"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CategoryPill tone={isExamBank ? "gold" : "navy"}>
                        {resource.Resource_Type}
                      </CategoryPill>
                      <span className="rounded-full border border-slate-200 bg-surface px-2.5 py-0.5 text-[11px] font-bold text-navy">
                        {resource.Department}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {resource.Resource_ID}
                    </span>
                  </div>

                  {/* Course & Clickable Resource Title */}
                  <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {resource.Course_Name}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenRecord({ kind: "study", record: resource })
                    }
                    className="mt-1 text-left text-base font-extrabold leading-snug text-navy transition hover:text-navy-light hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-lg"
                  >
                    {resource.Resource_Title}
                  </button>

                  {/* Highlighted Student Advice Block */}
                  <div className="mt-3.5 rounded-xl border border-gold/50 bg-gold-light/55 p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-navy-dark">
                      <Lightbulb
                        className="h-3.5 w-3.5 text-navy"
                        aria-hidden="true"
                      />
                      <span>Student Study Tip &amp; Advice</span>
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-navy-dark/95">
                      {resource.Student_Tips_And_Advice}
                    </p>
                  </div>
                </div>

                {/* Footer Attribution & Sibling Actions */}
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{resource.Contributor_Role}</span>
                    </span>
                    <span className="font-mono">
                      Verified {resource.Last_Verified}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {hasSafeUrl && (
                      <a
                        href={resource.Resource_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <span>Open Resource</span>
                        <ExternalLink
                          className="h-3.5 w-3.5 text-gold"
                          aria-hidden="true"
                        />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onOpenRecord({ kind: "study", record: resource })
                      }
                      className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-navy/15 bg-surface px-3.5 py-2 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <span>Details &amp; Pathways</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-gold"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
