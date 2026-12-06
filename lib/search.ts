import type { HubDataPayload } from "@/types/hub";
import { cleanStudentDescription } from "@/lib/format";
import {
  getRecordCategory,
  getRecordId,
  getRecordSubtitle,
  getRecordTitle,
  KIND_GROUP_HEADING,
  type HubRecordKind,
  type HubRecordRef,
} from "@/lib/hub-records";

export interface HighlightRange {
  start: number;
  end: number;
}

export interface SearchResultItem {
  id: string;
  ref: HubRecordRef;
  title: string;
  category: string;
  subtitle: string;
  snippet: string;
  snippetFieldLabel: string;
  score: number;
  matchedTerms: string[];
  prefixTerms: string[];
}

export interface SearchResultGroup {
  kind: HubRecordKind;
  heading: string;
  items: SearchResultItem[];
}

interface IndexedField {
  label: string;
  rawText: string;
  normText: string;
  words: string[];
  weight: number;
  isTitle?: boolean;
}

interface IndexedDocument {
  id: string;
  ref: HubRecordRef;
  title: string;
  category: string;
  subtitle: string;
  defaultSnippet: string;
  fields: IndexedField[];
}

export interface SearchIndex {
  documents: IndexedDocument[];
}

export const SEARCH_ALIASES: ReadonlyArray<{
  terms: readonly string[];
  expandsTo: readonly string[];
}> = [
  {
    terms: [
      "working papers",
      "working paper",
      "work papers",
      "work permit",
      "job permit",
      "employment",
      "job",
    ],
    expandsTo: ["work permit", "working papers", "employment certificate"],
  },
  {
    terms: ["boces", "cte", "vocational", "trade school", "career center", "emcc"],
    expandsTo: ["emcc", "eastern monroe career center", "boces", "career and technical"],
  },
  {
    terms: ["nhs", "honor society"],
    expandsTo: ["national honor society", "nhs", "community service"],
  },
  {
    terms: ["volunteering", "volunteer", "service hours", "community service"],
    expandsTo: ["community service", "volunteer", "national honor society"],
  },
  {
    terms: [
      "accelerate",
      "accelerated",
      "skip ahead",
      "instructional challenge",
      "double accelerated",
    ],
    expandsTo: ["acceleration", "double accelerated", "instructional challenge"],
  },
  {
    terms: ["transcript", "transcripts", "parchment"],
    expandsTo: ["transcripts", "parchment", "naviance", "common app"],
  },
  {
    terms: ["college apps", "college application", "common app", "naviance"],
    expandsTo: ["common app", "naviance", "transcripts"],
  },
  {
    terms: ["mental health", "stress", "anxiety", "therapy", "social worker", "wellness"],
    expandsTo: ["mental health", "counseling", "wellness", "social worker", "sources of strength"],
  },
  {
    terms: ["mun", "model un"],
    expandsTo: ["model un", "model united nations"],
  },
  {
    terms: ["coding", "programming", "cs", "ai"],
    expandsTo: ["computer science", "coding"],
  },
  {
    terms: ["lgbtq", "pride", "gsa"],
    expandsTo: ["gsa", "gender and sexuality"],
  },
  {
    terms: ["dnd", "d and d", "d&d"],
    expandsTo: ["dungeons and dragons"],
  },
  {
    terms: ["ski", "skiing", "snowboarding"],
    expandsTo: ["snowsports", "ski"],
  },
  {
    terms: ["summer", "sei"],
    expandsTo: ["summer enrichment", "sei"],
  },
  {
    terms: ["sports", "sport", "athletic", "athletics", "team", "teams"],
    expandsTo: ["athletics", "varsity", "jv", "sports"],
  },
  {
    terms: ["tryout", "tryouts", "clearance", "sports physical"],
    expandsTo: ["tryouts", "tryout", "eligibility", "clearance", "athletics"],
  },
  {
    terms: ["sutherland", "combined", "panthers", "pittsford combined"],
    expandsTo: ["pittsford combined", "sutherland"],
  },
  {
    terms: ["jv", "junior varsity"],
    expandsTo: ["jv", "junior varsity"],
  },
  {
    terms: ["varsity"],
    expandsTo: ["varsity"],
  },
  {
    terms: ["break", "breaks", "vacation", "no school", "holiday", "recess"],
    expandsTo: ["recess", "no school", "break", "holiday"],
  },
  {
    terms: ["regents", "finals", "exam", "exams"],
    expandsTo: ["regents", "exam", "exams"],
  },
  {
    terms: ["study", "study notes", "exam prep", "test prep", "review"],
    expandsTo: ["study", "practice", "review", "exam"],
  },
];

export const QUICK_SEARCHES = [
  { label: "Working Papers", query: "working papers" },
  { label: "Course Acceleration", query: "course acceleration" },
  { label: "Community Service", query: "community service" },
  { label: "EMCC / BOCES", query: "boces" },
] as const;

const SHORT_WHOLE_WORD_TERMS = new Set<string>([
  "ap",
  "un",
  "cs",
  "ai",
  "id",
  "pe",
  "jv",
]);

export function normalizeSearchText(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function makeField(
  label: string,
  rawText: string,
  weight: number,
  isTitle = false,
): IndexedField {
  const normText = normalizeSearchText(rawText);
  const words = normText ? normText.split(" ") : [];
  return { label, rawText: rawText.trim(), normText, words, weight, isTitle };
}

export function buildSearchIndex(
  data: Pick<
    HubDataPayload,
    "clubs" | "pathways" | "guides" | "athletics" | "keyDates" | "studyVault"
  >,
): SearchIndex {
  const documents: IndexedDocument[] = [];

  for (const guide of data.guides) {
    const ref: HubRecordRef = { kind: "guide", record: guide };
    documents.push({
      id: getRecordId(ref),
      ref,
      title: getRecordTitle(ref),
      category: getRecordCategory(ref),
      subtitle: getRecordSubtitle(ref),
      defaultSnippet: guide.Step_By_Step_Process,
      fields: [
        makeField("Title", guide.Task_Title, 10, true),
        makeField("Category", guide.Category, 5),
        makeField("Office / Room", guide.Office_Or_Room, 4),
        makeField("Staff Contact", guide.Staff_Contact, 4),
        makeField("Audience", guide.Target_Audience, 3),
        makeField("Deadlines & Rules", guide.Key_Deadlines_Or_Rules, 2),
        makeField("Steps", guide.Step_By_Step_Process, 2),
      ],
    });
  }

  for (const pathway of data.pathways) {
    const ref: HubRecordRef = { kind: "pathway", record: pathway };
    documents.push({
      id: getRecordId(ref),
      ref,
      title: getRecordTitle(ref),
      category: getRecordCategory(ref),
      subtitle: getRecordSubtitle(ref),
      defaultSnippet: pathway.Description_And_Details,
      fields: [
        makeField("Title", pathway.Program_Or_Course_Title, 10, true),
        makeField("Track", pathway.Track_Type, 5),
        makeField("Department", pathway.Department, 5),
        makeField("Grades", pathway.Grade_Levels, 3),
        makeField("Prerequisites", pathway.Prerequisites_And_Eligibility, 2),
        makeField("Details", pathway.Description_And_Details, 1),
      ],
    });
  }

  for (const keyDate of data.keyDates) {
    const ref: HubRecordRef = { kind: "keyDate", record: keyDate };
    documents.push({
      id: getRecordId(ref),
      ref,
      title: getRecordTitle(ref),
      category: getRecordCategory(ref),
      subtitle: getRecordSubtitle(ref),
      defaultSnippet: keyDate.Details,
      fields: [
        makeField("Event", keyDate.Title, 10, true),
        makeField("Date", keyDate.Display_Date, 6),
        makeField("Category", keyDate.Category, 5),
        makeField("Details", keyDate.Details, 3),
        makeField("Start Date", keyDate.Start_Date, 2),
        makeField("Event ID", keyDate.Event_ID, 2),
      ],
    });
  }

  for (const resource of data.studyVault) {
    const ref: HubRecordRef = { kind: "study", record: resource };
    documents.push({
      id: getRecordId(ref),
      ref,
      title: getRecordTitle(ref),
      category: getRecordCategory(ref),
      subtitle: getRecordSubtitle(ref),
      defaultSnippet: resource.Student_Tips_And_Advice,
      fields: [
        makeField("Course", resource.Course_Name, 10, true),
        makeField("Resource", resource.Resource_Title, 9, true),
        makeField("Department", resource.Department, 5),
        makeField("Resource Type", resource.Resource_Type, 4),
        makeField("Student Tips", resource.Student_Tips_And_Advice, 3),
        makeField("Moderated By", resource.Contributor_Role, 2),
        makeField("Resource ID", resource.Resource_ID, 2),
      ],
    });
  }

  for (const sport of data.athletics) {
    const ref: HubRecordRef = { kind: "athletics", record: sport };
    documents.push({
      id: getRecordId(ref),
      ref,
      title: getRecordTitle(ref),
      category: getRecordCategory(ref),
      subtitle: getRecordSubtitle(ref),
      defaultSnippet: sport.Tryout_And_Eligibility || sport.Schedule_And_Info,
      fields: [
        makeField("Sport Name", sport.Sport_Name, 10, true),
        makeField("Season", sport.Season, 5),
        makeField("Team Scope", sport.School_Scope, 5),
        makeField("Levels Offered", sport.Levels_Offered, 4),
        makeField("Tryouts & Eligibility", sport.Tryout_And_Eligibility, 3),
        makeField("Program Info", sport.Schedule_And_Info, 2),
        makeField("Sport ID", sport.Sport_ID, 2),
      ],
    });
  }

  for (const club of data.clubs) {
    const ref: HubRecordRef = { kind: "club", record: club };
    const cleanDesc = cleanStudentDescription(club.Description);
    documents.push({
      id: getRecordId(ref),
      ref,
      title: getRecordTitle(ref),
      category: getRecordCategory(ref),
      subtitle: getRecordSubtitle(ref),
      defaultSnippet: cleanDesc,
      fields: [
        makeField("Club Name", club.Club_Name, 10, true),
        makeField("Category", club.Category, 5),
        makeField("Advisor", club.Advisor_Name, 4),
        makeField("Location", club.Location_Room, 3),
        makeField("Schedule", club.Meeting_Schedule, 2),
        makeField("Description", cleanDesc, 1),
      ],
    });
  }

  return { documents };
}

interface QueryTermGroup {
  variants: string[];
  isActivePrefix: boolean;
}

function buildQueryGroups(rawQuery: string): QueryTermGroup[] {
  const endsWithWhitespace = /\s$/.test(rawQuery);
  let remaining = normalizeSearchText(rawQuery);
  if (!remaining) return [];

  const groups: QueryTermGroup[] = [];
  let tailConsumedByPhrase = false;

  // 1. Extract known multi-word alias phrases first (longest first)
  const phraseEntries: Array<{ phrase: string; expandsTo: readonly string[] }> = [];
  for (const entry of SEARCH_ALIASES) {
    for (const term of entry.terms) {
      const normTerm = normalizeSearchText(term);
      if (normTerm.includes(" ")) {
        phraseEntries.push({ phrase: normTerm, expandsTo: entry.expandsTo });
      }
    }
  }
  phraseEntries.sort((a, b) => b.phrase.length - a.phrase.length);

  for (const { phrase, expandsTo } of phraseEntries) {
    const padded = ` ${remaining} `;
    const target = ` ${phrase} `;
    if (padded.includes(target)) {
      if (remaining === phrase || remaining.endsWith(` ${phrase}`)) {
        tailConsumedByPhrase = true;
      }
      const variantSet = new Set<string>([
        phrase,
        ...expandsTo.map((e) => normalizeSearchText(e)),
      ]);
      groups.push({
        variants: Array.from(variantSet).filter(Boolean),
        isActivePrefix: false,
      });
      remaining = padded.replace(target, " ").trim().replace(/\s+/g, " ");
    }
  }

  // 2. Split remaining words into individual token groups
  const tokens = remaining ? remaining.split(" ").filter(Boolean) : [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const isActivePrefix =
      !endsWithWhitespace && !tailConsumedByPhrase && i === tokens.length - 1;

    if (
      !isActivePrefix &&
      tokens.length + groups.length > 1 &&
      (token === "and" || token === "or" || token === "the")
    ) {
      continue;
    }

    const variantSet = new Set<string>([token]);
    for (const entry of SEARCH_ALIASES) {
      const normalizedTerms = entry.terms.map((t) => normalizeSearchText(t));
      if (normalizedTerms.includes(token)) {
        for (const expanded of entry.expandsTo) {
          variantSet.add(normalizeSearchText(expanded));
        }
      }
    }
    groups.push({
      variants: Array.from(variantSet).filter(Boolean),
      isActivePrefix,
    });
  }

  return groups;
}

function scoreVariantInField(
  variant: string,
  field: IndexedField,
  isActivePrefix: boolean,
): number {
  if (!variant || !field.normText) return 0;

  if (variant.includes(" ")) {
    // Multi-word phrase variant
    const paddedField = ` ${field.normText} `;
    if (paddedField.includes(` ${variant} `)) {
      return field.weight * (field.normText === variant ? 2.2 : 1.6);
    }
    if (field.normText.includes(variant)) {
      return field.weight * 1.25;
    }
    return 0;
  }

  const isCompletedShortWord =
    !isActivePrefix &&
    (variant.length <= 3 || SHORT_WHOLE_WORD_TERMS.has(variant));

  if (isCompletedShortWord) {
    if (field.words.includes(variant)) {
      return field.weight * (field.normText === variant ? 2.0 : 1.6);
    }
    return 0;
  }

  // Exact word match (ranks above prefix match)
  if (field.words.includes(variant)) {
    return field.weight * (field.normText === variant ? 2.0 : 1.5);
  }

  // Word-prefix match (allows active short tokens like "u", "p", "e", "mo", "ro", "ch" to match word starts cleanly)
  if (field.words.some((w) => w.startsWith(variant))) {
    return field.weight * 1.25;
  }

  // Mid-word substring match only for 4+ char terms
  if (variant.length >= 4 && field.normText.includes(variant)) {
    return field.weight * 1.0;
  }

  return 0;
}

function buildSnippet(
  rawText: string,
  matchedTerms: string[],
  prefixTerms: string[],
): string {
  const clean = rawText.trim();
  if (!clean) return "";

  const ranges = findHighlightRanges(clean, matchedTerms, prefixTerms);
  const earliestIndex = ranges[0]?.start ?? -1;

  if (earliestIndex <= 28 || clean.length <= 120) {
    return clean.length > 130 ? `${clean.slice(0, 127).trimEnd()}…` : clean;
  }

  const start = Math.max(0, earliestIndex - 32);
  const end = Math.min(clean.length, start + 125);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < clean.length ? "…" : "";
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

export function searchHub(
  index: SearchIndex,
  rawQuery: string,
): SearchResultGroup[] {
  const groups = buildQueryGroups(rawQuery);
  if (groups.length === 0) return [];

  const matchedItems: SearchResultItem[] = [];

  for (const doc of index.documents) {
    let totalScore = 0;
    let allGroupsMatched = true;
    const matchedTermsSet = new Set<string>();
    const prefixTermsSet = new Set<string>();
    let bestNonTitleField: IndexedField | null = null;
    let bestNonTitleScore = 0;

    for (const group of groups) {
      let bestGroupScore = 0;
      let bestVariant = "";

      for (const field of doc.fields) {
        for (const variant of group.variants) {
          const score = scoreVariantInField(
            variant,
            field,
            group.isActivePrefix,
          );
          if (score > bestGroupScore) {
            bestGroupScore = score;
            bestVariant = variant;
          }
          if (!field.isTitle && score > bestNonTitleScore) {
            bestNonTitleScore = score;
            bestNonTitleField = field;
          }
        }
      }

      if (bestGroupScore === 0) {
        allGroupsMatched = false;
        break;
      }

      totalScore += bestGroupScore;
      if (bestVariant) {
        matchedTermsSet.add(bestVariant);
        if (group.isActivePrefix && !bestVariant.includes(" ")) {
          prefixTermsSet.add(bestVariant);
        }
        for (const part of bestVariant.split(" ")) {
          if (part.length >= 2) {
            matchedTermsSet.add(part);
          }
        }
      }
    }

    if (!allGroupsMatched) continue;

    const matchedTerms = Array.from(matchedTermsSet);
    const prefixTerms = Array.from(prefixTermsSet);
    const snippetSource = bestNonTitleField?.rawText || doc.defaultSnippet;
    const snippetFieldLabel = bestNonTitleField?.label || "Summary";

    matchedItems.push({
      id: doc.id,
      ref: doc.ref,
      title: doc.title,
      category: doc.category,
      subtitle: doc.subtitle,
      snippet: buildSnippet(snippetSource, matchedTerms, prefixTerms),
      snippetFieldLabel,
      score: totalScore,
      matchedTerms,
      prefixTerms,
    });
  }

  const sectionOrder: readonly HubRecordKind[] = [
    "guide",
    "keyDate",
    "pathway",
    "study",
    "athletics",
    "club",
  ];
  const grouped: SearchResultGroup[] = [];

  for (const kind of sectionOrder) {
    const items = matchedItems
      .filter((item) => item.ref.kind === kind)
      .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

    if (items.length > 0) {
      grouped.push({
        kind,
        heading: KIND_GROUP_HEADING[kind],
        items,
      });
    }
  }

  return grouped;
}

export function findHighlightRanges(
  text: string,
  terms: readonly string[],
  prefixTerms: readonly string[] = [],
): HighlightRange[] {
  if (!text || terms.length === 0) return [];

  const lowerText = text.toLowerCase();
  const prefixSet = new Set(
    prefixTerms.map((t) => t.trim().toLowerCase()).filter(Boolean),
  );
  const rawRanges: HighlightRange[] = [];

  for (const rawTerm of terms) {
    const term = rawTerm.trim().toLowerCase();
    if (!term) continue;

    const isPrefixTerm = prefixSet.has(term);
    const requireWholeWord =
      !isPrefixTerm &&
      (term.length <= 3 || SHORT_WHOLE_WORD_TERMS.has(term));
    const requireWordStart = isPrefixTerm || requireWholeWord;

    let pos = 0;
    while (pos < lowerText.length) {
      const idx = lowerText.indexOf(term, pos);
      if (idx === -1) break;

      const end = idx + term.length;
      if (requireWordStart) {
        const beforeOk = idx === 0 || !/[a-z0-9]/i.test(lowerText[idx - 1]);
        const afterOk =
          !requireWholeWord ||
          end === lowerText.length ||
          !/[a-z0-9]/i.test(lowerText[end]);
        if (beforeOk && afterOk) {
          rawRanges.push({ start: idx, end });
        }
      } else {
        rawRanges.push({ start: idx, end });
      }

      pos = idx + 1;
    }
  }

  if (rawRanges.length === 0) return [];

  rawRanges.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: HighlightRange[] = [rawRanges[0]];

  for (let i = 1; i < rawRanges.length; i++) {
    const current = rawRanges[i];
    const prev = merged[merged.length - 1];
    if (current.start <= prev.end) {
      prev.end = Math.max(prev.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
}
