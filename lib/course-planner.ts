"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  parseProgressionSteps,
  parseStructuredProgramList,
} from "@/lib/format";
import type { AcademicPathwayRecord } from "@/types/hub";

export type GradeLevel = 9 | 10 | 11 | 12;

export const GRADE_LEVELS: readonly GradeLevel[] = [9, 10, 11, 12] as const;

export const GRADE_META: Record<
  GradeLevel,
  { label: string; subtitle: string; shortLabel: string }
> = {
  9: { label: "Grade 9", subtitle: "Freshman", shortLabel: "G9" },
  10: { label: "Grade 10", subtitle: "Sophomore", shortLabel: "G10" },
  11: { label: "Grade 11", subtitle: "Junior", shortLabel: "G11" },
  12: { label: "Grade 12", subtitle: "Senior", shortLabel: "G12" },
};

export const COURSE_PLAN_STORAGE_KEY = "viking_hub_course_plan_v1";
const COURSE_PLAN_EVENT = "viking-hub:course-plan";

const ACCELERATED_COURSE_REGEX = /\b(AP|Honors|Accelerated|Dual[- ]Credit)\b/i;
const DEPT_LEADER_SUFFIX_REGEX = /\s*\(Dept\.?\s*Leader:[^)]*\)/gi;

export interface CatalogCourseBlock {
  id: string;
  title: string;
  department: string;
  sourcePathwayId: string;
  defaultGrade: GradeLevel;
  isAccelerated: boolean;
  isEMCC: boolean;
  isCoreProgression: boolean;
  alternativeIds: string[];
}

export interface CourseCatalog {
  allCourses: CatalogCourseBlock[];
  bankCourses: CatalogCourseBlock[];
  coursesById: ReadonlyMap<string, CatalogCourseBlock>;
  progressionPathwayIds: string[];
  departments: string[];
}

export interface PlannedCourseBlock {
  instanceId: string;
  catalogId: string | null;
  title: string;
  department: string;
  isAccelerated: boolean;
  isEMCC: boolean;
  isCustom: boolean;
  sourcePathwayId: string | null;
}

export interface CoursePlanState {
  version: 1;
  grades: Record<GradeLevel, PlannedCourseBlock[]>;
}

export interface PlanAdvisory {
  id: string;
  grade: GradeLevel | null;
  message: string;
}

function slugifyToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function cleanCourseBlockTitle(rawTitle: string): string {
  return rawTitle
    .replace(DEPT_LEADER_SUFFIX_REGEX, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function isAcceleratedCourseTitle(title: string): boolean {
  return ACCELERATED_COURSE_REGEX.test(title);
}

function isEmccPathway(pathway: AcademicPathwayRecord): boolean {
  const combined = `${pathway.Department} ${pathway.Program_Or_Course_Title} ${pathway.Track_Type}`;
  return /\b(emcc|boces|career\s*&\s*technical|cte)\b/i.test(combined);
}

function parseGradeFromStageLabel(
  stageLabel: string | null,
  fallbackIndex: number,
): GradeLevel {
  if (stageLabel) {
    const match = stageLabel.match(/\b(9|10|11|12)\b/);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed === 9 || parsed === 10 || parsed === 11 || parsed === 12) {
        return parsed;
      }
    }
  }
  const clamped = Math.min(12, Math.max(9, 9 + fallbackIndex));
  return clamped as GradeLevel;
}

function parseDefaultGradeFromRange(
  gradeLevelsText: string,
  isEMCC: boolean,
): GradeLevel {
  if (isEMCC) {
    return 11;
  }

  const matches = Array.from(gradeLevelsText.matchAll(/\b(9|10|11|12)\b/g))
    .map((m) => Number(m[1]))
    .filter((n): n is GradeLevel => n === 9 || n === 10 || n === 11 || n === 12);

  if (matches.length > 0) {
    return Math.min(...matches) as GradeLevel;
  }

  return 10;
}

function normalizeCourseTitleKey(title: string): string {
  return cleanCourseBlockTitle(title).toLowerCase();
}

/**
 * Dynamically extracts all core progression stages, swap alternatives,
 * structured electives, AP/Dual-Credit offerings, and EMCC career programs
 * strictly from the live `AcademicPathwayRecord[]` rows.
 */
export function buildCourseCatalogFromPathways(
  pathways: readonly AcademicPathwayRecord[],
): CourseCatalog {
  const allCourses: CatalogCourseBlock[] = [];
  const coursesById = new Map<string, CatalogCourseBlock>();
  const progressionPathwayIds: string[] = [];
  const departmentSet = new Set<string>();

  for (const pathway of pathways) {
    const pathwayId = pathway.Pathway_ID.trim();
    const department = pathway.Department.trim() || "General Studies";
    const emcc = isEmccPathway(pathway);
    const extractedTitlesForPathway = new Set<string>();

    // Pass 1: Multi-year "->" course progressions
    const progressionSteps = parseProgressionSteps(
      pathway.Prerequisites_And_Eligibility,
    );
    if (progressionSteps.length >= 2) {
      progressionPathwayIds.push(pathwayId);
      departmentSet.add(department);

      for (let stepIdx = 0; stepIdx < progressionSteps.length; stepIdx++) {
        const step = progressionSteps[stepIdx];
        const grade = parseGradeFromStageLabel(step.stageLabel, stepIdx);
        const stageBlocks: CatalogCourseBlock[] = [];
        const seenInStage = new Set<string>();

        for (const rawOption of step.options) {
          const title = cleanCourseBlockTitle(rawOption);
          const normTitle = normalizeCourseTitleKey(title);
          if (!title || seenInStage.has(normTitle)) continue;
          seenInStage.add(normTitle);
          extractedTitlesForPathway.add(normTitle);

          const baseId = `prog-${pathwayId}-g${grade}-${slugifyToken(title)}`;
          const id = coursesById.has(baseId)
            ? `${baseId}-${stageBlocks.length + 1}`
            : baseId;

          const block: CatalogCourseBlock = {
            id,
            title,
            department,
            sourcePathwayId: pathwayId,
            defaultGrade: grade,
            isAccelerated: isAcceleratedCourseTitle(title),
            isEMCC: emcc,
            isCoreProgression: true,
            alternativeIds: [],
          };

          stageBlocks.push(block);
          allCourses.push(block);
          coursesById.set(block.id, block);
        }

        // Wire sibling swap alternatives within the same pathway + grade stage
        if (stageBlocks.length > 1) {
          for (const block of stageBlocks) {
            block.alternativeIds = stageBlocks
              .filter((sibling) => sibling.id !== block.id)
              .map((sibling) => sibling.id);
          }
        }
      }
    }

    // Pass 2: Structured electives, courses, and EMCC career programs
    const parsedPrograms = parseStructuredProgramList(
      pathway.Description_And_Details,
    );
    if (parsedPrograms.items.length >= 2) {
      const defaultGrade = parseDefaultGradeFromRange(
        pathway.Grade_Levels,
        emcc,
      );
      departmentSet.add(department);

      for (let itemIdx = 0; itemIdx < parsedPrograms.items.length; itemIdx++) {
        const title = cleanCourseBlockTitle(parsedPrograms.items[itemIdx]);
        const normTitle = normalizeCourseTitleKey(title);
        if (!title || extractedTitlesForPathway.has(normTitle)) {
          continue;
        }
        extractedTitlesForPathway.add(normTitle);

        const prefix = emcc ? "emcc" : "elec";
        const baseId = `${prefix}-${pathwayId}-${slugifyToken(title)}`;
        const id = coursesById.has(baseId) ? `${baseId}-${itemIdx + 1}` : baseId;

        const block: CatalogCourseBlock = {
          id,
          title,
          department,
          sourcePathwayId: pathwayId,
          defaultGrade,
          isAccelerated: isAcceleratedCourseTitle(title),
          isEMCC: emcc,
          isCoreProgression: false,
          alternativeIds: [],
        };

        allCourses.push(block);
        coursesById.set(block.id, block);
      }
    }
  }

  // Deduplicate repeated titles across grade stages within the same pathway for the Add Course Bank
  const bankCourses: CatalogCourseBlock[] = [];
  const seenBankKeys = new Set<string>();

  for (const course of allCourses) {
    const bankKey = `${course.sourcePathwayId}::${normalizeCourseTitleKey(course.title)}`;
    if (seenBankKeys.has(bankKey)) continue;
    seenBankKeys.add(bankKey);
    bankCourses.push(course);
  }

  return {
    allCourses,
    bankCourses,
    coursesById,
    progressionPathwayIds,
    departments: Array.from(departmentSet).sort((a, b) => a.localeCompare(b)),
  };
}

export function createEmptyPlan(): CoursePlanState {
  return {
    version: 1,
    grades: {
      9: [],
      10: [],
      11: [],
      12: [],
    },
  };
}

function createPlannedBlockFromCatalog(
  course: CatalogCourseBlock,
  instanceId: string,
): PlannedCourseBlock {
  return {
    instanceId,
    catalogId: course.id,
    title: course.title,
    department: course.department,
    isAccelerated: course.isAccelerated,
    isEMCC: course.isEMCC,
    isCustom: false,
    sourcePathwayId: course.sourcePathwayId,
  };
}

function buildProgressionStarterPlan(
  catalog: CourseCatalog,
  preferAccelerated: boolean,
): CoursePlanState {
  const plan = createEmptyPlan();
  const prefix = preferAccelerated ? "acc" : "std";

  for (const pathwayId of catalog.progressionPathwayIds) {
    for (const grade of GRADE_LEVELS) {
      const stageOptions = catalog.allCourses.filter(
        (c) =>
          c.isCoreProgression &&
          c.sourcePathwayId === pathwayId &&
          c.defaultGrade === grade,
      );
      if (stageOptions.length === 0) continue;

      // Option A: Strictly match /\b(AP|Honors|Accelerated|Dual[- ]Credit)\b/i when available;
      // otherwise pick the standard (first) option at that grade stage.
      const chosen = preferAccelerated
        ? (stageOptions.find((c) => c.isAccelerated) ?? stageOptions[0])
        : stageOptions[0];

      plan.grades[grade].push(
        createPlannedBlockFromCatalog(chosen, `${prefix}-${chosen.id}`),
      );
    }
  }

  return plan;
}

export function buildStandardStarterPlan(
  catalog: CourseCatalog,
): CoursePlanState {
  return buildProgressionStarterPlan(catalog, false);
}

export function buildAcceleratedStarterPlan(
  catalog: CourseCatalog,
): CoursePlanState {
  return buildProgressionStarterPlan(catalog, true);
}

function generateInstanceId(prefix: string): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

export function moveCourseInPlan(
  plan: CoursePlanState,
  instanceId: string,
  targetGrade: GradeLevel,
  targetIndex?: number,
): CoursePlanState {
  let sourceGrade: GradeLevel | null = null;
  let sourceIndex = -1;
  let movingBlock: PlannedCourseBlock | null = null;

  for (const grade of GRADE_LEVELS) {
    const idx = plan.grades[grade].findIndex(
      (item) => item.instanceId === instanceId,
    );
    if (idx !== -1) {
      sourceGrade = grade;
      sourceIndex = idx;
      movingBlock = plan.grades[grade][idx];
      break;
    }
  }

  if (!movingBlock || sourceGrade === null) {
    return plan;
  }

  const nextGrades: Record<GradeLevel, PlannedCourseBlock[]> = {
    9: [...plan.grades[9]],
    10: [...plan.grades[10]],
    11: [...plan.grades[11]],
    12: [...plan.grades[12]],
  };

  nextGrades[sourceGrade].splice(sourceIndex, 1);

  const destination = nextGrades[targetGrade];
  if (typeof targetIndex === "number" && Number.isInteger(targetIndex)) {
    const adjustedIndex =
      sourceGrade === targetGrade && sourceIndex < targetIndex
        ? targetIndex - 1
        : targetIndex;
    const clampedIndex = Math.max(
      0,
      Math.min(destination.length, adjustedIndex),
    );
    destination.splice(clampedIndex, 0, movingBlock);
  } else {
    destination.push(movingBlock);
  }

  return {
    version: 1,
    grades: nextGrades,
  };
}

export function swapCourseInPlan(
  plan: CoursePlanState,
  instanceId: string,
  newCatalogId: string,
  catalog: CourseCatalog,
): CoursePlanState {
  const replacement = catalog.coursesById.get(newCatalogId);
  if (!replacement) {
    return plan;
  }

  let changed = false;
  const nextGrades: Record<GradeLevel, PlannedCourseBlock[]> = {
    9: [...plan.grades[9]],
    10: [...plan.grades[10]],
    11: [...plan.grades[11]],
    12: [...plan.grades[12]],
  };

  for (const grade of GRADE_LEVELS) {
    const idx = nextGrades[grade].findIndex(
      (item) => item.instanceId === instanceId,
    );
    if (idx !== -1) {
      nextGrades[grade][idx] = {
        ...nextGrades[grade][idx],
        catalogId: replacement.id,
        title: replacement.title,
        department: replacement.department,
        isAccelerated: replacement.isAccelerated,
        isEMCC: replacement.isEMCC,
        isCustom: false,
        sourcePathwayId: replacement.sourcePathwayId,
      };
      changed = true;
      break;
    }
  }

  return changed ? { version: 1, grades: nextGrades } : plan;
}

export function addCatalogCourseToPlan(
  plan: CoursePlanState,
  catalogCourse: CatalogCourseBlock,
  targetGrade: GradeLevel,
): CoursePlanState {
  const existingInGrade = plan.grades[targetGrade];
  const targetNormTitle = normalizeCourseTitleKey(catalogCourse.title);

  const isDuplicate = existingInGrade.some(
    (item) =>
      item.catalogId === catalogCourse.id ||
      normalizeCourseTitleKey(item.title) === targetNormTitle,
  );
  if (isDuplicate) {
    return plan;
  }

  const nextGrades: Record<GradeLevel, PlannedCourseBlock[]> = {
    9: [...plan.grades[9]],
    10: [...plan.grades[10]],
    11: [...plan.grades[11]],
    12: [...plan.grades[12]],
  };

  nextGrades[targetGrade].push(
    createPlannedBlockFromCatalog(
      catalogCourse,
      generateInstanceId(catalogCourse.id),
    ),
  );

  return {
    version: 1,
    grades: nextGrades,
  };
}

export function addCustomCourseToPlan(
  plan: CoursePlanState,
  rawTitle: string,
  rawDepartment: string,
  targetGrade: GradeLevel,
): CoursePlanState {
  const title = rawTitle.trim().slice(0, 80);
  if (!title) {
    return plan;
  }

  const department = rawDepartment.trim().slice(0, 48) || "Personal / Elective";
  const targetNormTitle = normalizeCourseTitleKey(title);
  if (
    plan.grades[targetGrade].some(
      (item) => normalizeCourseTitleKey(item.title) === targetNormTitle,
    )
  ) {
    return plan;
  }

  const nextGrades: Record<GradeLevel, PlannedCourseBlock[]> = {
    9: [...plan.grades[9]],
    10: [...plan.grades[10]],
    11: [...plan.grades[11]],
    12: [...plan.grades[12]],
  };

  nextGrades[targetGrade].push({
    instanceId: generateInstanceId("custom"),
    catalogId: null,
    title,
    department,
    isAccelerated: isAcceleratedCourseTitle(title),
    isEMCC: false,
    isCustom: true,
    sourcePathwayId: null,
  });

  return {
    version: 1,
    grades: nextGrades,
  };
}

export function removeCourseFromPlan(
  plan: CoursePlanState,
  instanceId: string,
): CoursePlanState {
  let changed = false;
  const nextGrades: Record<GradeLevel, PlannedCourseBlock[]> = {
    9: plan.grades[9].filter((item) => {
      if (item.instanceId === instanceId) {
        changed = true;
        return false;
      }
      return true;
    }),
    10: plan.grades[10].filter((item) => {
      if (item.instanceId === instanceId) {
        changed = true;
        return false;
      }
      return true;
    }),
    11: plan.grades[11].filter((item) => {
      if (item.instanceId === instanceId) {
        changed = true;
        return false;
      }
      return true;
    }),
    12: plan.grades[12].filter((item) => {
      if (item.instanceId === instanceId) {
        changed = true;
        return false;
      }
      return true;
    }),
  };

  return changed ? { version: 1, grades: nextGrades } : plan;
}

/**
 * Pure non-blocking counselor advisories for student and family review.
 */
export function evaluatePlanAdvisories(plan: CoursePlanState): PlanAdvisory[] {
  const advisories: PlanAdvisory[] = [];

  const hasEarlyEmcc =
    plan.grades[9].some((item) => item.isEMCC) ||
    plan.grades[10].some((item) => item.isEMCC);

  if (hasEarlyEmcc) {
    advisories.push({
      id: "emcc-early-grade",
      grade: null,
      message:
        "EMCC half-day career programs are typically taken in Grades 11–12 — confirm timing with your MHS counselor.",
    });
  }

  for (const grade of GRADE_LEVELS) {
    const items = plan.grades[grade];
    const acceleratedCount = items.filter((item) => item.isAccelerated).length;

    if (acceleratedCount >= 4) {
      advisories.push({
        id: `heavy-ap-grade-${grade}`,
        grade,
        message: `Grade ${grade} has ${acceleratedCount} AP/Honors courses — consider reviewing overall workload balance with your counselor.`,
      });
    }

    if (items.length === 0) {
      advisories.push({
        id: `empty-grade-${grade}`,
        grade,
        message: `Grade ${grade} currently has no planned courses.`,
      });
    }
  }

  return advisories;
}

function isValidPlannedBlock(value: unknown): value is PlannedCourseBlock {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.instanceId === "string" &&
    obj.instanceId.trim().length > 0 &&
    (typeof obj.catalogId === "string" || obj.catalogId === null) &&
    typeof obj.title === "string" &&
    obj.title.trim().length > 0 &&
    typeof obj.department === "string" &&
    typeof obj.isAccelerated === "boolean" &&
    typeof obj.isEMCC === "boolean" &&
    typeof obj.isCustom === "boolean" &&
    (typeof obj.sourcePathwayId === "string" || obj.sourcePathwayId === null)
  );
}

/**
 * Pure validator/parser for persisted `CoursePlanState` JSON.
 * Returns `null` when storage is absent or invalid so callers can fall back to the standard starter plan.
 */
export function parseCoursePlan(raw: string | null): CoursePlanState | null {
  if (!raw || typeof raw !== "string") {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    const rawGrades = record.grades;
    if (
      !rawGrades ||
      typeof rawGrades !== "object" ||
      Array.isArray(rawGrades)
    ) {
      return null;
    }

    const gradesObj = rawGrades as Record<string, unknown>;
    const cleanGrades: Record<GradeLevel, PlannedCourseBlock[]> = {
      9: [],
      10: [],
      11: [],
      12: [],
    };

    for (const grade of GRADE_LEVELS) {
      const list = gradesObj[String(grade)];
      if (!Array.isArray(list)) {
        return null;
      }
      const seenIds = new Set<string>();
      for (const item of list.slice(0, 30)) {
        if (!isValidPlannedBlock(item)) continue;
        if (seenIds.has(item.instanceId)) continue;
        seenIds.add(item.instanceId);
        cleanGrades[grade].push({
          instanceId: item.instanceId.trim(),
          catalogId: item.catalogId?.trim() || null,
          title: item.title.trim().slice(0, 120),
          department: item.department.trim().slice(0, 80) || "General Studies",
          isAccelerated: item.isAccelerated,
          isEMCC: item.isEMCC,
          isCustom: item.isCustom,
          sourcePathwayId: item.sourcePathwayId?.trim() || null,
        });
      }
    }

    return {
      version: 1,
      grades: cleanGrades,
    };
  } catch (err) {
    if (typeof console !== "undefined") {
      console.warn("Unable to parse Viking Hub course plan JSON:", err);
    }
    return null;
  }
}

function subscribeToCoursePlanStore(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === COURSE_PLAN_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(COURSE_PLAN_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(COURSE_PLAN_EVENT, callback);
  };
}

function getClientCoursePlanSnapshot(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(COURSE_PLAN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerCoursePlanSnapshot(): string | null {
  return null;
}

function writeCoursePlanToStorage(nextPlan: CoursePlanState): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(
      COURSE_PLAN_STORAGE_KEY,
      JSON.stringify(nextPlan),
    );
    window.dispatchEvent(new Event(COURSE_PLAN_EVENT));
  } catch (err) {
    if (typeof console !== "undefined") {
      console.warn("Unable to persist Viking Hub course plan:", err);
    }
  }
}

function noopSubscribe(): () => void {
  return () => {};
}

/**
 * Hydration-safe shared hook for reading and mutating the 4-year course block plan.
 * Matches `useGuideProgress()` architecture so SSR and initial hydration output match 100%.
 */
export function useCoursePlan(catalog: CourseCatalog) {
  const rawSnapshot = useSyncExternalStore(
    subscribeToCoursePlanStore,
    getClientCoursePlanSnapshot,
    getServerCoursePlanSnapshot,
  );

  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const defaultPlan = useMemo(
    () => buildStandardStarterPlan(catalog),
    [catalog],
  );

  const savedPlan = useMemo(
    () => (isHydrated ? parseCoursePlan(rawSnapshot) : null),
    [isHydrated, rawSnapshot],
  );

  const plan = savedPlan ?? defaultPlan;

  const getCurrentPlanForMutation = useCallback((): CoursePlanState => {
    const latest = parseCoursePlan(getClientCoursePlanSnapshot());
    return latest ?? defaultPlan;
  }, [defaultPlan]);

  const moveCourse = useCallback(
    (instanceId: string, targetGrade: GradeLevel, targetIndex?: number) => {
      const current = getCurrentPlanForMutation();
      const next = moveCourseInPlan(current, instanceId, targetGrade, targetIndex);
      writeCoursePlanToStorage(next);
    },
    [getCurrentPlanForMutation],
  );

  const swapCourseAlternative = useCallback(
    (instanceId: string, newCatalogId: string) => {
      const current = getCurrentPlanForMutation();
      const next = swapCourseInPlan(current, instanceId, newCatalogId, catalog);
      writeCoursePlanToStorage(next);
    },
    [catalog, getCurrentPlanForMutation],
  );

  const addCatalogCourse = useCallback(
    (catalogCourse: CatalogCourseBlock, targetGrade: GradeLevel) => {
      const current = getCurrentPlanForMutation();
      const next = addCatalogCourseToPlan(current, catalogCourse, targetGrade);
      writeCoursePlanToStorage(next);
    },
    [getCurrentPlanForMutation],
  );

  const addCustomCourse = useCallback(
    (title: string, department: string, targetGrade: GradeLevel) => {
      const current = getCurrentPlanForMutation();
      const next = addCustomCourseToPlan(current, title, department, targetGrade);
      writeCoursePlanToStorage(next);
    },
    [getCurrentPlanForMutation],
  );

  const removeCourse = useCallback(
    (instanceId: string) => {
      const current = getCurrentPlanForMutation();
      const next = removeCourseFromPlan(current, instanceId);
      writeCoursePlanToStorage(next);
    },
    [getCurrentPlanForMutation],
  );

  const applyPreset = useCallback(
    (preset: "standard" | "accelerated") => {
      const next =
        preset === "accelerated"
          ? buildAcceleratedStarterPlan(catalog)
          : buildStandardStarterPlan(catalog);
      writeCoursePlanToStorage(next);
    },
    [catalog],
  );

  const clearBoard = useCallback(() => {
    writeCoursePlanToStorage(createEmptyPlan());
  }, []);

  return {
    plan,
    isHydrated,
    hasSavedPlan: savedPlan !== null,
    moveCourse,
    swapCourseAlternative,
    addCatalogCourse,
    addCustomCourse,
    removeCourse,
    applyPreset,
    clearBoard,
  };
}
