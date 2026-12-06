"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Info,
  Layers,
  Link2,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { useCopyFeedback } from "@/components/hub/ui/useCopyFeedback";
import {
  buildCourseCatalogFromPathways,
  evaluatePlanAdvisories,
  GRADE_LEVELS,
  GRADE_META,
  useCoursePlan,
  type CatalogCourseBlock,
  type GradeLevel,
  type PlannedCourseBlock,
} from "@/lib/course-planner";
import type { HubRecordRef } from "@/lib/hub-records";
import type { AcademicPathwayRecord } from "@/types/hub";

interface CourseBlockPlannerProps {
  pathways: readonly AcademicPathwayRecord[];
  onOpenRecord: (ref: HubRecordRef) => void;
}

const DRAG_MIME_TYPE = "application/x-viking-course";

type DragCoursePayload =
  | { kind: "planned"; instanceId: string }
  | { kind: "catalog"; catalogId: string };

type BankFilterKey = "ALL" | "ELECTIVES_AP" | "EMCC" | `DEPT:${string}`;

function parseDragPayload(raw: string): DragCoursePayload | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    if (
      obj.kind === "planned" &&
      typeof obj.instanceId === "string" &&
      obj.instanceId.trim().length > 0
    ) {
      return { kind: "planned", instanceId: obj.instanceId.trim() };
    }
    if (
      obj.kind === "catalog" &&
      typeof obj.catalogId === "string" &&
      obj.catalogId.trim().length > 0
    ) {
      return { kind: "catalog", catalogId: obj.catalogId.trim() };
    }
    return null;
  } catch {
    return null;
  }
}

function getDepartmentAccentClass(
  department: string,
  isEMCC: boolean,
  isCustom: boolean,
): string {
  if (isCustom) return "bg-slate-400";
  if (isEMCC) return "bg-navy-dark";
  const lower = department.toLowerCase();
  if (lower.includes("social studies")) return "bg-navy";
  if (lower.includes("math")) return "bg-sky-600";
  if (lower.includes("science") && !lower.includes("computer")) {
    return "bg-emerald-600";
  }
  if (lower.includes("english")) return "bg-amber-500";
  if (lower.includes("world language")) return "bg-indigo-600";
  if (lower.includes("computer") || lower.includes("business")) {
    return "bg-gold";
  }
  return "bg-navy-light";
}

function stopDragPropagation(
  event:
    | ReactMouseEvent<HTMLElement>
    | ReactPointerEvent<HTMLElement>
    | ReactDragEvent<HTMLElement>,
) {
  event.stopPropagation();
}

function preventControlDragStart(event: ReactDragEvent<HTMLElement>) {
  event.preventDefault();
  event.stopPropagation();
}

export function CourseBlockPlanner({
  pathways,
  onOpenRecord,
}: CourseBlockPlannerProps) {
  const catalog = useMemo(
    () => buildCourseCatalogFromPathways(pathways),
    [pathways],
  );

  const pathwaysById = useMemo(() => {
    const map = new Map<string, AcademicPathwayRecord>();
    for (const p of pathways) {
      map.set(p.Pathway_ID.trim(), p);
    }
    return map;
  }, [pathways]);

  const {
    plan,
    moveCourse,
    swapCourseAlternative,
    addCatalogCourse,
    addCustomCourse,
    removeCourse,
    applyPreset,
    clearBoard,
  } = useCoursePlan(catalog);

  const { copiedKey, copy } = useCopyFeedback();

  // Drag-and-drop state (strictly scoped to our custom Viking Hub MIME payload)
  const activeDragRef = useRef<DragCoursePayload | null>(null);
  const [draggingInstanceId, setDraggingInstanceId] = useState<string | null>(
    null,
  );
  const [dragOverGrade, setDragOverGrade] = useState<GradeLevel | null>(null);

  // Two-click clear board confirmation (auto-resets after 3s)
  const [confirmClear, setConfirmClear] = useState(false);
  const clearTimerRef = useRef<number | null>(null);

  // Course bank state
  const [bankOpen, setBankOpen] = useState(true);
  const [bankSearch, setBankSearch] = useState("");
  const [bankFilter, setBankFilter] = useState<BankFilterKey>("ALL");
  const [targetAddGrade, setTargetAddGrade] = useState<GradeLevel>(10);

  // Custom course inline form state
  const [customTitle, setCustomTitle] = useState("");
  const [customDepartment, setCustomDepartment] = useState(
    "Personal / Elective",
  );
  const [customGrade, setCustomGrade] = useState<GradeLevel>(9);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  const advisories = useMemo(() => evaluatePlanAdvisories(plan), [plan]);

  const stats = useMemo(() => {
    let totalCourses = 0;
    let acceleratedCount = 0;
    let emccCount = 0;
    const perGrade: Record<GradeLevel, { total: number; accelerated: number }> =
      {
        9: { total: 0, accelerated: 0 },
        10: { total: 0, accelerated: 0 },
        11: { total: 0, accelerated: 0 },
        12: { total: 0, accelerated: 0 },
      };

    for (const grade of GRADE_LEVELS) {
      const items = plan.grades[grade];
      const acc = items.filter((i) => i.isAccelerated).length;
      const emcc = items.filter((i) => i.isEMCC).length;
      perGrade[grade] = { total: items.length, accelerated: acc };
      totalCourses += items.length;
      acceleratedCount += acc;
      emccCount += emcc;
    }

    return { totalCourses, acceleratedCount, emccCount, perGrade };
  }, [plan]);

  // Map normalized course titles & catalog IDs currently on the board to their grade(s)
  const placedGradesByKey = useMemo(() => {
    const byCatalogId = new Map<string, GradeLevel[]>();
    const byTitle = new Map<string, GradeLevel[]>();

    for (const grade of GRADE_LEVELS) {
      for (const item of plan.grades[grade]) {
        if (item.catalogId) {
          const list = byCatalogId.get(item.catalogId) ?? [];
          if (!list.includes(grade)) list.push(grade);
          byCatalogId.set(item.catalogId, list);
        }
        const normTitle = item.title.trim().toLowerCase();
        const titleList = byTitle.get(normTitle) ?? [];
        if (!titleList.includes(grade)) titleList.push(grade);
        byTitle.set(normTitle, titleList);
      }
    }

    return { byCatalogId, byTitle };
  }, [plan]);

  const filteredBankCourses = useMemo(() => {
    const tokens = bankSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);

    return catalog.bankCourses.filter((course) => {
      if (bankFilter === "EMCC" && !course.isEMCC) {
        return false;
      }
      if (
        bankFilter === "ELECTIVES_AP" &&
        !(!course.isCoreProgression && !course.isEMCC) &&
        !course.isAccelerated
      ) {
        return false;
      }
      if (bankFilter.startsWith("DEPT:")) {
        const deptName = bankFilter.slice(5);
        if (course.department !== deptName) return false;
      }

      if (tokens.length === 0) return true;

      const haystack = [
        course.title,
        course.department,
        course.isEMCC ? "emcc boces career technical cte" : "",
        course.isAccelerated ? "ap honors accelerated dual credit" : "",
        `grade ${course.defaultGrade}`,
      ]
        .join(" ")
        .toLowerCase();

      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [catalog.bankCourses, bankFilter, bankSearch]);

  function hasVikingDragPayload(event: ReactDragEvent<HTMLElement>): boolean {
    if (activeDragRef.current !== null) return true;
    const types = Array.from(event.dataTransfer?.types ?? []);
    return types.includes(DRAG_MIME_TYPE);
  }

  function handlePlannedDragStart(
    event: ReactDragEvent<HTMLElement>,
    block: PlannedCourseBlock,
  ) {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest("select, button, input, a, [data-no-drag='true']")
    ) {
      event.preventDefault();
      return;
    }

    const payload: DragCoursePayload = {
      kind: "planned",
      instanceId: block.instanceId,
    };
    activeDragRef.current = payload;
    setDraggingInstanceId(block.instanceId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(DRAG_MIME_TYPE, JSON.stringify(payload));
  }

  function handleCatalogDragStart(
    event: ReactDragEvent<HTMLElement>,
    course: CatalogCourseBlock,
  ) {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest("select, button, input, a, [data-no-drag='true']")
    ) {
      event.preventDefault();
      return;
    }

    const payload: DragCoursePayload = {
      kind: "catalog",
      catalogId: course.id,
    };
    activeDragRef.current = payload;
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData(DRAG_MIME_TYPE, JSON.stringify(payload));
  }

  function handleDragEnd() {
    activeDragRef.current = null;
    setDraggingInstanceId(null);
    setDragOverGrade(null);
  }

  function handleColumnDragOver(
    event: ReactDragEvent<HTMLElement>,
    grade: GradeLevel,
  ) {
    if (!hasVikingDragPayload(event)) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect =
      activeDragRef.current?.kind === "catalog" ? "copy" : "move";
    if (dragOverGrade !== grade) {
      setDragOverGrade(grade);
    }
  }

  function handleColumnDragLeave(
    event: ReactDragEvent<HTMLElement>,
    grade: GradeLevel,
  ) {
    const related = event.relatedTarget;
    if (
      related instanceof Node &&
      event.currentTarget.contains(related)
    ) {
      return;
    }
    if (dragOverGrade === grade) {
      setDragOverGrade(null);
    }
  }

  function resolveDroppedPayload(
    event: ReactDragEvent<HTMLElement>,
  ): DragCoursePayload | null {
    const raw = event.dataTransfer.getData(DRAG_MIME_TYPE);
    const parsed = parseDragPayload(raw);
    return parsed ?? activeDragRef.current;
  }

  function handleColumnDrop(
    event: ReactDragEvent<HTMLElement>,
    targetGrade: GradeLevel,
    targetIndex?: number,
  ) {
    const payload = resolveDroppedPayload(event);
    activeDragRef.current = null;
    setDraggingInstanceId(null);
    setDragOverGrade(null);

    if (!payload) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (payload.kind === "planned") {
      moveCourse(payload.instanceId, targetGrade, targetIndex);
      return;
    }

    const catalogCourse = catalog.coursesById.get(payload.catalogId);
    if (catalogCourse) {
      addCatalogCourse(catalogCourse, targetGrade);
    }
  }

  function handleClearClick() {
    if (!confirmClear) {
      setConfirmClear(true);
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      clearTimerRef.current = window.setTimeout(() => {
        setConfirmClear(false);
      }, 3000);
      return;
    }

    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
    }
    setConfirmClear(false);
    clearBoard();
  }

  function handleCopyPlannerLink() {
    if (typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#pathways?mode=planner`;
    void copy("planner-link", shareUrl);
  }

  function handleAddCustomSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customTitle.trim()) return;
    addCustomCourse(customTitle, customDepartment, customGrade);
    setCustomTitle("");
  }

  function handleOpenSourcePathway(sourcePathwayId: string | null) {
    if (!sourcePathwayId) return;
    const record = pathwaysById.get(sourcePathwayId);
    if (record) {
      onOpenRecord({ kind: "pathway", record });
    }
  }

  return (
    <div className="space-y-5">
      {/* Print-Only Counselor Header */}
      <div className="planner-print-only border-b-2 border-navy pb-3">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
              Pittsford Mendon High School · Viking Hub
            </p>
            <h2 className="text-xl font-extrabold text-navy">
              4-Year Draft Course Block Plan (Grades 9–12)
            </h2>
          </div>
          <p className="font-mono text-xs font-bold text-navy">
            {stats.totalCourses} Courses · {stats.acceleratedCount} AP/Honors
            {stats.emccCount > 0 ? ` · ${stats.emccCount} EMCC` : ""}
          </p>
        </div>
        <p className="mt-1 text-[11px] text-slate-600">
          Personal draft planning worksheet for student, family, and MHS
          Counseling conversations. Official prerequisites and placement are
          confirmed with your school counselor.
        </p>
      </div>

      {/* Top Toolbar & Live Metrics Strip */}
      <section
        aria-label="4-Year Course Planner Controls"
        className="no-print space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-gold">
                <CalendarRange className="h-3 w-3" aria-hidden="true" />
                <span>Grades 9–12 Interactive Draft</span>
              </span>
              <span className="rounded-full border border-slate-200 bg-surface px-2.5 py-0.5 font-mono text-[11px] font-bold text-navy">
                {stats.totalCourses} Planned
              </span>
              <span className="rounded-full border border-gold/60 bg-gold-light px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-navy-dark">
                {stats.acceleratedCount} AP / Honors / Dual-Credit
              </span>
              {stats.emccCount > 0 && (
                <span className="rounded-full border border-navy/20 bg-navy/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-navy">
                  {stats.emccCount} EMCC
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Drag course blocks across grades on desktop—or use 1-tap{" "}
              <strong className="font-semibold text-navy">Swap</strong> and{" "}
              <strong className="font-semibold text-navy">← / →</strong>{" "}
              controls on mobile. Saved automatically on this device.
            </p>
          </div>

          {/* Per-grade compact summary pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono font-bold text-slate-600">
            {GRADE_LEVELS.map((grade) => (
              <span
                key={grade}
                className="rounded-lg border border-slate-200 bg-surface px-2 py-1 text-navy"
              >
                {GRADE_META[grade].shortLabel}: {stats.perGrade[grade].total}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => applyPreset("standard")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-surface px-3 py-1.5 text-xs font-bold text-navy transition hover:border-navy/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <RotateCcw className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
            <span>Load Standard Core</span>
          </button>

          <button
            type="button"
            onClick={() => applyPreset("accelerated")}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-gold/70 bg-gold-light px-3 py-1.5 text-xs font-extrabold text-navy-dark transition hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            <Sparkles className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
            <span>Load Honors / AP Track</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-navy px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Printer className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Print Plan for Counselor</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPlannerLink}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {copiedKey === "planner-link" ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
                  <span>Copy Planner Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClearClick}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                confirmClear
                  ? "border-amber-500 bg-amber-50 text-amber-900"
                  : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50/70 hover:text-amber-900"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{confirmClear ? "Click again to clear" : "Clear Board"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Soft Non-Blocking Counselor Advisories */}
      {advisories.length > 0 && (
        <section
          role="status"
          aria-label="Counselor Planning Notes"
          className="rounded-2xl border border-gold/60 bg-gold-light/70 p-4"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-navy"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-navy-dark">
                Counselor Planning Notes ({advisories.length})
              </p>
              <ul className="space-y-1 text-xs font-medium leading-relaxed text-navy-dark/90">
                {advisories.map((adv) => (
                  <li key={adv.id}>• {adv.message}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 4-Column Interactive Grade Board */}
      <section
        aria-label="Grades 9 through 12 Course Columns"
        className="planner-print-grid grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {GRADE_LEVELS.map((grade) => {
          const gradeItems = plan.grades[grade];
          const meta = GRADE_META[grade];
          const isDropTarget = dragOverGrade === grade;
          const gradeAccCount = stats.perGrade[grade].accelerated;

          return (
            <div
              key={grade}
              onDragOver={(e) => handleColumnDragOver(e, grade)}
              onDragLeave={(e) => handleColumnDragLeave(e, grade)}
              onDrop={(e) => handleColumnDrop(e, grade)}
              aria-label={`${meta.label} (${meta.subtitle}) planned courses`}
              className={`planner-print-col flex min-h-[260px] flex-col rounded-2xl border p-3.5 transition ${
                isDropTarget
                  ? "border-gold bg-gold-light/30 ring-2 ring-gold"
                  : "border-slate-200/90 bg-white shadow-2xs"
              }`}
            >
              {/* Grade Column Header */}
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="text-sm font-extrabold text-navy">
                    {meta.label}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {meta.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {gradeAccCount > 0 && (
                    <span className="rounded-full border border-gold/60 bg-gold-light px-2 py-0.5 font-mono text-[10px] font-extrabold text-navy-dark">
                      {gradeAccCount} AP/H
                    </span>
                  )}
                  <span className="rounded-full bg-navy px-2 py-0.5 font-mono text-[11px] font-extrabold text-gold">
                    {gradeItems.length}
                  </span>
                </div>
              </div>

              {/* Planned Course Cards */}
              {gradeItems.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-surface/70 p-4 text-center">
                  <p className="text-xs font-bold text-slate-500">
                    No courses in {meta.label}
                  </p>
                  <p className="no-print mt-1 text-[11px] text-slate-400">
                    Drag a course here or add one from the Course Bank below.
                  </p>
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-2.5">
                  {gradeItems.map((block, index) => {
                    const catalogEntry = block.catalogId
                      ? catalog.coursesById.get(block.catalogId) ?? null
                      : null;

                    const alternativeBlocks: CatalogCourseBlock[] =
                      catalogEntry
                        ? catalogEntry.alternativeIds
                            .map((altId) => catalog.coursesById.get(altId))
                            .filter((item): item is CatalogCourseBlock =>
                              Boolean(item),
                            )
                        : [];

                    const allStageOptions: CatalogCourseBlock[] =
                      catalogEntry && alternativeBlocks.length >= 2
                        ? [catalogEntry, ...alternativeBlocks].sort((a, b) =>
                            a.isAccelerated === b.isAccelerated
                              ? a.title.localeCompare(b.title)
                              : a.isAccelerated
                                ? 1
                                : -1,
                          )
                        : [];

                    const hasSourcePathway = Boolean(
                      block.sourcePathwayId &&
                        pathwaysById.has(block.sourcePathwayId),
                    );
                    const accentClass = getDepartmentAccentClass(
                      block.department,
                      block.isEMCC,
                      block.isCustom,
                    );
                    const isBeingDragged =
                      draggingInstanceId === block.instanceId;

                    return (
                      <article
                        key={block.instanceId}
                        draggable
                        onDragStart={(e) => handlePlannedDragStart(e, block)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleColumnDragOver(e, grade)}
                        onDrop={(e) => handleColumnDrop(e, grade, index)}
                        className={`planner-print-card group relative overflow-hidden rounded-xl border bg-white p-3 pl-4 shadow-2xs transition ${
                          isBeingDragged
                            ? "border-gold opacity-55 ring-2 ring-gold/50"
                            : "border-slate-200/90 hover:border-navy/30 hover:shadow-xs"
                        }`}
                      >
                        {/* Left Department Accent Stripe */}
                        <div
                          aria-hidden="true"
                          className={`absolute top-0 bottom-0 left-0 w-1.5 ${accentClass}`}
                        />

                        {/* Title, Grip Handle & Badges */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold leading-snug text-navy">
                              {block.title}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                              {block.department}
                            </p>
                          </div>

                          <span
                            aria-hidden="true"
                            title="Drag to move across grades"
                            className="no-print hidden shrink-0 cursor-grab rounded p-0.5 text-slate-300 transition group-hover:text-navy active:cursor-grabbing sm:inline-flex"
                          >
                            <GripVertical className="h-4 w-4" />
                          </span>
                        </div>

                        {/* Status Badges */}
                        {(block.isAccelerated ||
                          block.isEMCC ||
                          block.isCustom) && (
                          <div className="mt-2 flex flex-wrap items-center gap-1">
                            {block.isAccelerated && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-gold/50 bg-gold-light px-1.5 py-0.5 text-[10px] font-extrabold text-navy-dark">
                                <Sparkles
                                  className="h-2.5 w-2.5 text-navy"
                                  aria-hidden="true"
                                />
                                <span>AP / Honors</span>
                              </span>
                            )}
                            {block.isEMCC && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-navy px-1.5 py-0.5 text-[10px] font-extrabold text-gold">
                                <Wrench
                                  className="h-2.5 w-2.5"
                                  aria-hidden="true"
                                />
                                <span>EMCC / CTE</span>
                              </span>
                            )}
                            {block.isCustom && (
                              <span className="inline-flex items-center rounded-md border border-slate-200 bg-surface px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                Personal
                              </span>
                            )}
                          </div>
                        )}

                        {/* 1-Tap Swap Level Control (Option A: Button for 2-option stages, Inline <select> for 3+ option stages) */}
                        {alternativeBlocks.length === 1 && (
                          <div
                            data-no-drag="true"
                            draggable={false}
                            onMouseDown={stopDragPropagation}
                            onPointerDown={stopDragPropagation}
                            onDragStart={preventControlDragStart}
                            className="no-print mt-2.5"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                swapCourseAlternative(
                                  block.instanceId,
                                  alternativeBlocks[0].id,
                                )
                              }
                              className="inline-flex min-h-[32px] w-full items-center justify-center gap-1.5 rounded-lg border border-gold/60 bg-gold-light/70 px-2.5 py-1 text-[11px] font-bold text-navy-dark transition hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                            >
                              <ArrowLeftRight
                                className="h-3 w-3 shrink-0 text-navy"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                Swap → {alternativeBlocks[0].title}
                              </span>
                            </button>
                          </div>
                        )}

                        {allStageOptions.length >= 3 && catalogEntry && (
                          <div
                            data-no-drag="true"
                            draggable={false}
                            onMouseDown={stopDragPropagation}
                            onPointerDown={stopDragPropagation}
                            onDragStart={preventControlDragStart}
                            className="no-print mt-2.5"
                          >
                            <label className="sr-only" htmlFor={`swap-${block.instanceId}`}>
                              Swap {block.title} with another Grade {grade} option
                            </label>
                            <div className="relative">
                              <ArrowLeftRight
                                className="pointer-events-none absolute top-1/2 left-2.5 h-3 w-3 -translate-y-1/2 text-navy"
                                aria-hidden="true"
                              />
                              <select
                                id={`swap-${block.instanceId}`}
                                value={catalogEntry.id}
                                onChange={(e) =>
                                  swapCourseAlternative(
                                    block.instanceId,
                                    e.target.value,
                                  )
                                }
                                onMouseDown={stopDragPropagation}
                                onPointerDown={stopDragPropagation}
                                onDragStart={preventControlDragStart}
                                className="min-h-[32px] w-full cursor-pointer appearance-none rounded-lg border border-gold/60 bg-gold-light/70 py-1 pr-7 pl-7 text-[11px] font-bold text-navy-dark transition hover:bg-gold-light focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold"
                              >
                                {allStageOptions.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.id === catalogEntry.id
                                      ? `Level: ${opt.title}`
                                      : `Swap → ${opt.title}`}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-navy"
                                aria-hidden="true"
                              />
                            </div>
                          </div>
                        )}

                        {/* Mobile & Keyboard Accessible Action Controls */}
                        <div
                          data-no-drag="true"
                          draggable={false}
                          onMouseDown={stopDragPropagation}
                          onPointerDown={stopDragPropagation}
                          onDragStart={preventControlDragStart}
                          className="no-print mt-2.5 flex items-center justify-between gap-1 border-t border-slate-100 pt-2"
                        >
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={grade === 9}
                              onClick={() =>
                                moveCourse(
                                  block.instanceId,
                                  (grade - 1) as GradeLevel,
                                )
                              }
                              aria-label={`Move ${block.title} to Grade ${grade - 1}`}
                              title={
                                grade === 9
                                  ? "Already in Grade 9"
                                  : `Move to Grade ${grade - 1}`
                              }
                              className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-surface text-navy transition hover:border-navy/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              <ArrowLeft
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>

                            <button
                              type="button"
                              disabled={grade === 12}
                              onClick={() =>
                                moveCourse(
                                  block.instanceId,
                                  (grade + 1) as GradeLevel,
                                )
                              }
                              aria-label={`Move ${block.title} to Grade ${grade + 1}`}
                              title={
                                grade === 12
                                  ? "Already in Grade 12"
                                  : `Move to Grade ${grade + 1}`
                              }
                              className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-surface text-navy transition hover:border-navy/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            {hasSourcePathway && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenSourcePathway(block.sourcePathwayId)
                                }
                                aria-label={`Inspect official prerequisites for ${block.title}`}
                                title="Inspect prerequisites & official PCSD link"
                                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-surface text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                              >
                                <Info
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => removeCourse(block.instanceId)}
                              aria-label={`Remove ${block.title} from Grade ${grade}`}
                              title="Remove from board"
                              className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-surface text-slate-500 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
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
        })}
      </section>

      {/* Expandable Add Courses, Electives & EMCC Blocks Bank */}
      <section
        aria-label="Add Courses, Electives and EMCC Blocks"
        className="no-print overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-surface/60 px-4 py-3.5 sm:px-5">
          <button
            type="button"
            onClick={() => setBankOpen((prev) => !prev)}
            aria-expanded={bankOpen}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy text-gold">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-navy">
                Add Courses, Electives &amp; EMCC Blocks
              </h3>
              <p className="text-[11px] font-medium text-slate-500">
                {catalog.bankCourses.length} live PMHS courses extracted from
                Academic Pathways · drag to any grade or 1-tap add
              </p>
            </div>
            <span className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy">
              {bankOpen ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
          </button>

          {/* Target Grade Quick Selector for 2-Tap Mobile Adding */}
          {bankOpen && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Add to:
              </span>
              <div
                role="radiogroup"
                aria-label="Target grade for quick-add courses"
                className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5"
              >
                {GRADE_LEVELS.map((grade) => {
                  const active = targetAddGrade === grade;
                  return (
                    <button
                      key={grade}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTargetAddGrade(grade)}
                      className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                        active
                          ? "bg-navy text-gold shadow-2xs"
                          : "text-slate-600 hover:bg-surface hover:text-navy"
                      }`}
                    >
                      Grade {grade}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {bankOpen && (
          <div className="space-y-4 p-4 sm:p-5">
            {/* Search & Department Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Search live PMHS electives, AP Computer Science, Psychology, Culinary Arts, Welding..."
                  aria-label="Search live course bank"
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-surface py-2 pr-10 pl-10 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-sm"
                />
                {bankSearch.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBankSearch("")}
                    aria-label="Clear course bank search"
                    className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-navy"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(
                  [
                    { key: "ALL" as BankFilterKey, label: `All (${catalog.bankCourses.length})` },
                    { key: "ELECTIVES_AP" as BankFilterKey, label: "Electives & AP" },
                    { key: "EMCC" as BankFilterKey, label: "EMCC / BOCES" },
                    ...catalog.departments.map((dept) => ({
                      key: `DEPT:${dept}` as BankFilterKey,
                      label: dept,
                    })),
                  ]
                ).map((pill) => {
                  const selected = bankFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setBankFilter(pill.key)}
                      className={`inline-flex min-h-[34px] shrink-0 items-center rounded-xl border px-3 py-1 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                        selected
                          ? "border-navy bg-navy text-white"
                          : "border-slate-200 bg-surface text-slate-700 hover:border-gold hover:bg-gold-light hover:text-navy-dark"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Catalog Course Bank Grid */}
            {filteredBankCourses.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-surface p-6 text-center">
                <p className="text-xs font-bold text-navy">
                  No catalog courses match &ldquo;{bankSearch.trim()}&rdquo;
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Clear the search filter or add it as a personal course block
                  below (e.g., Band, Orchestra, Studio Art, or Study Hall).
                </p>
              </div>
            ) : (
              <div className="grid max-h-[340px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBankCourses.map((course) => {
                  const normTitle = course.title.trim().toLowerCase();
                  const placedGrades =
                    placedGradesByKey.byTitle.get(normTitle) ??
                    placedGradesByKey.byCatalogId.get(course.id) ??
                    [];
                  const alreadyInTarget = placedGrades.includes(targetAddGrade);
                  const accentClass = getDepartmentAccentClass(
                    course.department,
                    course.isEMCC,
                    false,
                  );

                  return (
                    <div
                      key={course.id}
                      draggable
                      onDragStart={(e) => handleCatalogDragStart(e, course)}
                      onDragEnd={handleDragEnd}
                      className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/90 bg-white p-3 pl-4 shadow-2xs transition hover:border-gold hover:shadow-xs"
                    >
                      <div
                        aria-hidden="true"
                        className={`absolute top-0 bottom-0 left-0 w-1.5 ${accentClass}`}
                      />

                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-extrabold leading-snug text-navy">
                            {course.title}
                          </p>
                          <span
                            aria-hidden="true"
                            className="hidden shrink-0 cursor-grab text-slate-300 sm:inline-flex"
                          >
                            <GripVertical className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                          {course.department} · Typical G{course.defaultGrade}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          {course.isAccelerated && (
                            <span className="rounded-md border border-gold/50 bg-gold-light px-1.5 py-0.5 text-[10px] font-extrabold text-navy-dark">
                              AP / Honors
                            </span>
                          )}
                          {course.isEMCC && (
                            <span className="rounded-md bg-navy px-1.5 py-0.5 text-[10px] font-extrabold text-gold">
                              EMCC
                            </span>
                          )}
                          {placedGrades.length > 0 && (
                            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              On board: {placedGrades.map((g) => `G${g}`).join(", ")}
                            </span>
                          )}
                        </div>
                      </div>

                      <div
                        data-no-drag="true"
                        draggable={false}
                        onMouseDown={stopDragPropagation}
                        onPointerDown={stopDragPropagation}
                        onDragStart={preventControlDragStart}
                        className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2"
                      >
                        <button
                          type="button"
                          disabled={alreadyInTarget}
                          onClick={() =>
                            addCatalogCourse(course, targetAddGrade)
                          }
                          className={`inline-flex min-h-[32px] flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                            alreadyInTarget
                              ? "cursor-default border border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "bg-navy text-white hover:bg-navy-light"
                          }`}
                        >
                          {alreadyInTarget ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>In Grade {targetAddGrade}</span>
                            </>
                          ) : (
                            <>
                              <Plus
                                className="h-3 w-3 text-gold"
                                aria-hidden="true"
                              />
                              <span>Add to Grade {targetAddGrade}</span>
                            </>
                          )}
                        </button>

                        {pathwaysById.has(course.sourcePathwayId) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSourcePathway(course.sourcePathwayId)
                            }
                            aria-label={`Inspect pathway details for ${course.title}`}
                            className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-surface text-navy transition hover:border-gold hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                          >
                            <Info className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Inline + Add Custom Course Block Form */}
            <form
              onSubmit={handleAddCustomSubmit}
              className="rounded-xl border border-slate-200/90 bg-surface p-3.5"
            >
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-navy">
                + Add Custom Course Block (Band, Orchestra, Art, PE, Study Hall)
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label htmlFor="custom-course-title" className="sr-only">
                    Custom course name
                  </label>
                  <input
                    id="custom-course-title"
                    type="text"
                    maxLength={80}
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g., Symphonic Band, Studio Art, Orchestra..."
                    className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold/50"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="custom-course-dept" className="sr-only">
                    Category
                  </label>
                  <select
                    id="custom-course-dept"
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold/50"
                  >
                    <option value="Personal / Elective">
                      Personal / Elective
                    </option>
                    <option value="Music & Performing Arts">
                      Music &amp; Performing Arts
                    </option>
                    <option value="Visual Arts">Visual Arts</option>
                    <option value="Physical Education & Health">
                      PE &amp; Health
                    </option>
                    <option value="Technology & Design">
                      Technology &amp; Design
                    </option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="custom-course-grade" className="sr-only">
                    Grade level
                  </label>
                  <select
                    id="custom-course-grade"
                    value={customGrade}
                    onChange={(e) =>
                      setCustomGrade(Number(e.target.value) as GradeLevel)
                    }
                    className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold/50"
                  >
                    {GRADE_LEVELS.map((g) => (
                      <option key={g} value={g}>
                        Grade {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={!customTitle.trim()}
                    className="inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-xl bg-navy px-3 py-1.5 text-xs font-bold text-white transition hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <Plus className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Institutional Counseling Disclaimer Footer */}
      <footer className="flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 text-xs leading-relaxed text-slate-600 shadow-2xs">
        <BookOpen
          className="mt-0.5 h-4 w-4 shrink-0 text-navy"
          aria-hidden="true"
        />
        <p>
          <strong className="font-bold text-navy">Draft Planning Tool:</strong>{" "}
          Personal draft planning tool for student and family conversations.
          Official graduation requirements, prerequisites, and final course
          placement are confirmed with MHS Counseling and the PCSD Program of
          Studies.
        </p>
      </footer>
    </div>
  );
}
