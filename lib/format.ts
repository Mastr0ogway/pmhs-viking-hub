export interface CategoryTally {
  name: string;
  count: number;
}

export interface ParsedDescription {
  cleanText: string;
  editorialNotes: string[];
}

const EDITORIAL_NOTE_REGEX =
  /\s*\((?:Note:|EDGE CASE FLAG:|Currently shows\b|Listed as\b)[^)]*\)\.?\s*/gi;

/**
 * Strips internal CMS audit parentheticals such as "(Note: Listed as [enter description here]...)"
 * or "(EDGE CASE FLAG: ...)" from student-facing card descriptions while preserving them
 * for the muted "Record details" drawer footer.
 */
export function parseStudentDescription(rawText: string): ParsedDescription {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { cleanText: "", editorialNotes: [] };
  }

  const editorialNotes: string[] = [];
  const cleanText = trimmed
    .replace(EDITORIAL_NOTE_REGEX, (match) => {
      const cleanedMatch = match
        .trim()
        .replace(/^\(/, "")
        .replace(/\)\.?$/, "")
        .trim();
      if (cleanedMatch) {
        editorialNotes.push(cleanedMatch);
      }
      return " ";
    })
    .replace(/\s{2,}/g, " ")
    .trim();

  return {
    cleanText: cleanText || trimmed,
    editorialNotes,
  };
}

export function cleanStudentDescription(rawText: string): string {
  return parseStudentDescription(rawText).cleanText;
}

export const cleanDescription = cleanStudentDescription;

export interface ProgressionStep {
  stepNumber: number;
  stageLabel: string | null;
  courseText: string;
  options: string[];
  hasAcceleratedOption: boolean;
}

/**
 * Splits "->" delimited course progression strings into structured flowchart nodes.
 * Extracts optional stage labels before ":" (e.g. "Grade 9") and splits " or " course options.
 */
export function parseProgressionSteps(rawText: string): ProgressionStep[] {
  const trimmed = rawText.trim();
  if (!trimmed || !trimmed.includes("->")) {
    return [];
  }

  const segments = trimmed
    .split(/\s*->\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length < 2) {
    return [];
  }

  return segments.map((segment, idx) => {
    const colonIndex = segment.indexOf(":");
    let stageLabel: string | null = null;
    let courseText = segment;

    if (colonIndex > 0 && colonIndex < 24) {
      stageLabel = segment.slice(0, colonIndex).trim();
      courseText = segment.slice(colonIndex + 1).trim();
    }

    const options = courseText
      .split(/\s+or\s+/i)
      .map((opt) => opt.trim())
      .filter(Boolean);

    const hasAcceleratedOption = /\b(AP|Honors|Accelerated|Dual[- ]Credit)\b/i.test(
      courseText,
    );

    return {
      stepNumber: idx + 1,
      stageLabel,
      courseText,
      options: options.length > 0 ? options : [courseText],
      hasAcceleratedOption,
    };
  });
}

export interface ParsedProgramDetails {
  leadSummary: string;
  listHeading: string | null;
  items: string[];
}

/**
 * Detects "Programs include: ..." or "Electives include ..." lists in pathway descriptions
 * and splits comma-separated items (ignoring commas inside parentheses and stripping leading "and ").
 */
export function parseStructuredProgramList(
  rawText: string,
): ParsedProgramDetails {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { leadSummary: "", listHeading: null, items: [] };
  }

  const match = trimmed.match(
    /^(.*?)(?:^|\.\s+)(Programs|Electives|Courses)\s+include:?\s+(.+?)\.?$/i,
  );

  if (!match) {
    return { leadSummary: trimmed, listHeading: null, items: [] };
  }

  const leadPrefix = match[1]?.trim() ?? "";
  const leadSummary = leadPrefix
    ? leadPrefix.endsWith(".")
      ? leadPrefix
      : `${leadPrefix}.`
    : "";
  const kindWord = match[2] ?? "Programs";
  const rawList = match[3]?.trim() ?? "";

  const items: string[] = [];
  let current = "";
  let depth = 0;

  for (const ch of rawList) {
    if (ch === "(") depth += 1;
    if (ch === ")" && depth > 0) depth -= 1;
    if (ch === "," && depth === 0) {
      items.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) {
    items.push(current.trim());
  }

  // Handle concise two-item lists joined only by "and" without commas
  // (e.g., "Electives include Creative Writing and Public Speaking.")
  // without disturbing comma-separated items like "Law and Justice".
  if (items.length === 1) {
    const twoItemMatch = items[0].match(
      /^([A-Z][^,]+?)\s+and\s+([A-Z][^,]+?)\.?$/,
    );
    if (twoItemMatch) {
      items.splice(0, 1, twoItemMatch[1].trim(), twoItemMatch[2].trim());
    }
  }

  const cleanedItems = items
    .map((item) => item.replace(/^and\s+/i, "").replace(/\.$/, "").trim())
    .filter(Boolean);

  if (cleanedItems.length < 2) {
    return { leadSummary: trimmed, listHeading: null, items: [] };
  }

  return {
    leadSummary,
    listHeading: `${kindWord} Included (${cleanedItems.length})`,
    items: cleanedItems,
  };
}

/**
 * Deterministic Eastern Time (America/New_York) formatter so Server and Client
 * components render identical strings without hydration mismatches.
 */
export function formatEasternTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Splits "Step 1: ... Step 2: ..." strings into discrete step items.
 * Falls back to a single-element array with the full text when not numbered.
 */
export function splitSteps(rawProcess: string): string[] {
  const trimmed = rawProcess.trim();
  if (!trimmed) return [];

  const matches = Array.from(trimmed.matchAll(/Step\s+\d+\s*:\s*/gi));
  if (matches.length === 0) {
    return [trimmed];
  }

  const steps: string[] = [];
  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const start = (currentMatch.index ?? 0) + currentMatch[0].length;
    const end =
      i + 1 < matches.length ? (matches[i + 1].index ?? trimmed.length) : trimmed.length;
    const stepBody = trimmed.slice(start, end).trim();
    if (stepBody) {
      steps.push(stepBody);
    }
  }

  return steps.length > 0 ? steps : [trimmed];
}

export interface ParsedGuideSteps {
  steps: string[];
  isNumbered: boolean;
}

/**
 * Parses a guide's `Step_By_Step_Process` into discrete step items and indicates
 * whether the source text uses numbered "Step N:" markers (vs. a single-paragraph guide like ACT-005).
 */
export function parseGuideSteps(rawProcess: string): ParsedGuideSteps {
  const trimmed = rawProcess.trim();
  if (!trimmed) {
    return { steps: [], isNumbered: false };
  }

  const hasNumberedMarkers = /Step\s+\d+\s*:\s*/i.test(trimmed);
  const steps = splitSteps(trimmed);
  return {
    steps,
    isNumbered: hasNumberedMarkers && steps.length > 0,
  };
}

export interface PhoneTextSegment {
  type: "text" | "phone";
  value: string;
  href?: string;
}

const US_PHONE_REGEX = /(?:\(\d{3}\)\s*|\b\d{3}-)\d{3}-\d{4}\b/g;

/**
 * Splits text containing US phone numbers (e.g. "585-267-1660" or "(585) 267-1660")
 * into plain text and clickable `tel:` segments, while keeping numbers preceded by "Fax"
 * as plain text so users do not dial a fax line.
 */
export function parsePhoneSegments(rawText: string): PhoneTextSegment[] {
  if (!rawText) {
    return [];
  }

  const segments: PhoneTextSegment[] = [];
  let lastIndex = 0;

  for (const match of rawText.matchAll(US_PHONE_REGEX)) {
    const idx = match.index ?? 0;
    const matchedText = match[0];
    const prefixContext = rawText.slice(Math.max(0, idx - 10), idx);
    const isFax = /fax\s*:?\s*$/i.test(prefixContext);

    if (idx > lastIndex) {
      segments.push({
        type: "text",
        value: rawText.slice(lastIndex, idx),
      });
    }

    if (isFax) {
      segments.push({
        type: "text",
        value: matchedText,
      });
    } else {
      const digits = matchedText.replace(/\D/g, "");
      segments.push({
        type: "phone",
        value: matchedText,
        href: `tel:${digits}`,
      });
    }

    lastIndex = idx + matchedText.length;
  }

  if (lastIndex < rawText.length) {
    segments.push({
      type: "text",
      value: rawText.slice(lastIndex),
    });
  }

  return segments.length > 0 ? segments : [{ type: "text", value: rawText }];
}

/**
 * Strictly validates that a URL string is a well-formed `http:` or `https:` URL
 * (rejecting `javascript:`, `data:`, `vbscript:`, relative paths, or malformed strings).
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Masks a Google Spreadsheet ID for internal diagnostic displays (e.g., "••••qBqFVs")
 * so the full 44-character ID is never rendered on screen.
 */
export function maskSpreadsheetId(spreadsheetId: string): string {
  const trimmed = spreadsheetId.trim();
  if (trimmed.length <= 6) {
    return "••••••";
  }
  return `••••${trimmed.slice(-6)}`;
}

export function parseLevelsOffered(rawLevels: string): string[] {
  return rawLevels
    .split(/\s*[,/|•]\s*/)
    .map((level) => level.trim())
    .filter(Boolean);
}

export function isCombinedSchoolScope(schoolScope: string): boolean {
  return /\b(combined|sutherland|panthers)\b/i.test(schoolScope);
}

const MONTH_ABBREVS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

/**
 * Deterministic `YYYY-MM-DD` date string in `America/New_York` derived from an ISO timestamp
 * so Server Component HTML and initial Client hydration match 100%.
 */
export function getEasternDateYmd(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "2026-01-01";
  }
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export interface YmdDateParts {
  year: number;
  month: number;
  monthShort: string;
  day: number;
}

export function parseYmdDateParts(ymd: string): YmdDateParts | null {
  const match = ymd.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return {
    year,
    month,
    monthShort: MONTH_ABBREVS[month - 1],
    day,
  };
}

export function daysBetweenYmd(fromYmd: string, toYmd: string): number | null {
  const from = parseYmdDateParts(fromYmd);
  const to = parseYmdDateParts(toYmd);
  if (!from || !to) return null;
  const fromUtc = Date.UTC(from.year, from.month - 1, from.day);
  const toUtc = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function isKeyDateUpcomingOrActive(
  event: { Start_Date: string; End_Date: string },
  referenceYmd: string,
): boolean {
  const effectiveEnd = (event.End_Date || event.Start_Date).trim();
  return effectiveEnd >= referenceYmd;
}

export function isKeyDateActiveNow(
  event: { Start_Date: string; End_Date: string },
  referenceYmd: string,
): boolean {
  const start = event.Start_Date.trim();
  const end = (event.End_Date || event.Start_Date).trim();
  return Boolean(start) && start <= referenceYmd && end >= referenceYmd;
}

export function tallyByField<T>(
  records: readonly T[],
  selector: (item: T) => string,
): CategoryTally[] {
  const counts = new Map<string, number>();
  for (const item of records) {
    const key = selector(item).trim() || "Uncategorized";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
