import { cleanStudentDescription } from "@/lib/format";
import type {
  AcademicPathwayRecord,
  AthleticsRecord,
  ClubRecord,
  KeyDateRecord,
  StudentActionGuideRecord,
  StudyResourceRecord,
} from "@/types/hub";

export type HubView =
  | "overview"
  | "pathfinder"
  | "clubs"
  | "pathways"
  | "guides";

export type ActivitiesMode = "clubs" | "athletics";

export const HUB_VIEWS: readonly HubView[] = [
  "overview",
  "pathfinder",
  "clubs",
  "pathways",
  "guides",
] as const;

export type HubRecordRef =
  | { kind: "club"; record: ClubRecord }
  | { kind: "pathway"; record: AcademicPathwayRecord }
  | { kind: "guide"; record: StudentActionGuideRecord }
  | { kind: "athletics"; record: AthleticsRecord }
  | { kind: "keyDate"; record: KeyDateRecord }
  | { kind: "study"; record: StudyResourceRecord };

export type HubRecordKind = HubRecordRef["kind"];

export const KIND_TO_VIEW: Record<HubRecordKind, HubView> = {
  club: "clubs",
  athletics: "clubs",
  pathway: "pathways",
  study: "pathways",
  guide: "guides",
  keyDate: "overview",
};

export const KIND_LABEL: Record<HubRecordKind, string> = {
  club: "Club & Activity",
  athletics: "PMHS Athletics",
  pathway: "Academic Pathway",
  study: "Study Vault Resource",
  guide: "Student Action Guide",
  keyDate: "Key Date & Break",
};

export const KIND_GROUP_HEADING: Record<HubRecordKind, string> = {
  guide: "Student Action Guides",
  keyDate: "2026–2027 Key Dates",
  pathway: "Academic Pathways",
  study: "Student Study Vault",
  athletics: "PMHS Athletics",
  club: "Clubs & Activities",
};

export function isHubView(value: string): value is HubView {
  return (HUB_VIEWS as readonly string[]).includes(value);
}

export function getRecordId(ref: HubRecordRef): string {
  switch (ref.kind) {
    case "club":
      return ref.record.Club_ID;
    case "pathway":
      return ref.record.Pathway_ID;
    case "guide":
      return ref.record.Guide_ID;
    case "athletics":
      return ref.record.Sport_ID;
    case "keyDate":
      return ref.record.Event_ID;
    case "study":
      return ref.record.Resource_ID;
  }
}

export function getRecordTitle(ref: HubRecordRef): string {
  switch (ref.kind) {
    case "club":
      return ref.record.Club_Name;
    case "pathway":
      return ref.record.Program_Or_Course_Title;
    case "guide":
      return ref.record.Task_Title;
    case "athletics":
      return ref.record.Sport_Name;
    case "keyDate":
      return ref.record.Title;
    case "study":
      return `${ref.record.Course_Name} — ${ref.record.Resource_Title}`;
  }
}

export function getRecordCategory(ref: HubRecordRef): string {
  switch (ref.kind) {
    case "club":
      return ref.record.Category;
    case "pathway":
      return ref.record.Track_Type;
    case "guide":
      return ref.record.Category;
    case "athletics":
      return ref.record.Season;
    case "keyDate":
      return ref.record.Category;
    case "study":
      return ref.record.Resource_Type;
  }
}

export function getRecordUrl(ref: HubRecordRef): string {
  switch (ref.kind) {
    case "club":
      return ref.record.Official_Source_URL;
    case "pathway":
      return ref.record.Official_Source_URL;
    case "guide":
      return ref.record.Official_URL;
    case "athletics":
      return ref.record.Official_Source_URL;
    case "keyDate":
      return ref.record.Official_URL;
    case "study":
      return ref.record.Resource_URL;
  }
}

export function getRecordSubtitle(ref: HubRecordRef): string {
  switch (ref.kind) {
    case "club":
      return `${ref.record.Advisor_Name} · ${ref.record.Location_Room}`;
    case "pathway":
      return `${ref.record.Department} · ${ref.record.Grade_Levels}`;
    case "guide":
      return `${ref.record.Office_Or_Room} · ${ref.record.Target_Audience}`;
    case "athletics":
      return `${ref.record.Season} · ${ref.record.School_Scope}`;
    case "keyDate":
      return `${ref.record.Display_Date} · ${ref.record.Category}`;
    case "study":
      return `${ref.record.Department} · ${ref.record.Contributor_Role}`;
  }
}

export type PathwaysMode = "browse" | "planner" | "study";

export interface ParsedHubHash {
  view: HubView | null;
  recordId: string | null;
  topic: string | null;
  query: string | null;
  mode: string | null;
}

export function parseHubHash(rawHash: string): ParsedHubHash {
  const cleaned = rawHash.replace(/^#/, "").trim();
  if (!cleaned) {
    return { view: null, recordId: null, topic: null, query: null, mode: null };
  }
  const [viewPart, queryPart] = cleaned.split("?");
  const normalizedView = viewPart?.trim().toLowerCase() ?? "";
  const view = isHubView(normalizedView) ? normalizedView : null;
  const params = new URLSearchParams(queryPart ?? "");
  const recordId = params.get("id")?.trim() || null;
  const topic = params.get("topic")?.trim().toLowerCase() || null;
  const query = params.get("q")?.trim() || null;
  const mode = params.get("mode")?.trim().toLowerCase() || null;
  return { view, recordId, topic, query, mode };
}

export function formatActivitiesHash(options: {
  mode?: ActivitiesMode;
  recordId?: string | null;
}): string {
  const params = new URLSearchParams();
  if (options.mode === "athletics") {
    params.set("mode", "athletics");
  }
  const trimmedId = options.recordId?.trim() ?? "";
  if (trimmedId) {
    params.set("id", trimmedId);
  }
  const serialized = params.toString();
  return serialized ? `#clubs?${serialized}` : "#clubs";
}

export function formatRecordHash(ref: HubRecordRef): string {
  const id = getRecordId(ref);
  if (ref.kind === "athletics") {
    return formatActivitiesHash({ mode: "athletics", recordId: id });
  }
  if (ref.kind === "study") {
    return formatPathwaysHash({ mode: "study", recordId: id });
  }
  const view = KIND_TO_VIEW[ref.kind];
  return `#${view}?id=${encodeURIComponent(id)}`;
}

export function formatPathwaysHash(options: {
  mode?: PathwaysMode;
  recordId?: string | null;
}): string {
  const params = new URLSearchParams();
  if (options.mode === "planner" || options.mode === "study") {
    params.set("mode", options.mode);
  }
  const trimmedId = options.recordId?.trim() ?? "";
  if (trimmedId) {
    params.set("id", trimmedId);
  }
  const serialized = params.toString();
  return serialized ? `#pathways?${serialized}` : "#pathways";
}

export function formatPathfinderHash(options: {
  topic?: string | null;
  query?: string | null;
  recordId?: string | null;
}): string {
  const params = new URLSearchParams();
  const trimmedQuery = options.query?.trim() ?? "";
  const trimmedTopic = options.topic?.trim().toLowerCase() ?? "";
  const trimmedId = options.recordId?.trim() ?? "";

  if (trimmedQuery) {
    params.set("q", trimmedQuery);
  } else if (trimmedTopic) {
    params.set("topic", trimmedTopic);
  }

  if (trimmedId) {
    params.set("id", trimmedId);
  }

  const serialized = params.toString();
  return serialized ? `#pathfinder?${serialized}` : "#pathfinder";
}

export function findRecordById(
  data: {
    clubs: readonly ClubRecord[];
    pathways: readonly AcademicPathwayRecord[];
    guides: readonly StudentActionGuideRecord[];
    athletics?: readonly AthleticsRecord[];
    keyDates?: readonly KeyDateRecord[];
    studyVault?: readonly StudyResourceRecord[];
  },
  id: string,
): HubRecordRef | null {
  const normalized = id.trim().toUpperCase();
  if (!normalized) return null;

  const club = data.clubs.find(
    (c) => c.Club_ID.trim().toUpperCase() === normalized,
  );
  if (club) return { kind: "club", record: club };

  const sport = (data.athletics ?? []).find(
    (a) => a.Sport_ID.trim().toUpperCase() === normalized,
  );
  if (sport) return { kind: "athletics", record: sport };

  const pathway = data.pathways.find(
    (p) => p.Pathway_ID.trim().toUpperCase() === normalized,
  );
  if (pathway) return { kind: "pathway", record: pathway };

  const study = (data.studyVault ?? []).find(
    (s) => s.Resource_ID.trim().toUpperCase() === normalized,
  );
  if (study) return { kind: "study", record: study };

  const keyDate = (data.keyDates ?? []).find(
    (k) => k.Event_ID.trim().toUpperCase() === normalized,
  );
  if (keyDate) return { kind: "keyDate", record: keyDate };

  const guide = data.guides.find(
    (g) => g.Guide_ID.trim().toUpperCase() === normalized,
  );
  if (guide) return { kind: "guide", record: guide };

  return null;
}

/**
 * Extracts individual faculty advisor names from a ClubRecord `Advisor_Name` string.
 * Ignores placeholder phrases ("Listed as Open", "See Counseling") and parenthetical notes.
 */
export function extractAdvisorNames(rawAdvisorField: string): string[] {
  const trimmed = rawAdvisorField.trim();
  if (
    !trimmed ||
    /listed as open|see counseling|^open$/i.test(trimmed)
  ) {
    return [];
  }

  const withoutStudentPrefix = trimmed.replace(/^Student Presidents:\s*/i, "");
  const withoutParens = withoutStudentPrefix
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  const parts = withoutParens
    .split(/\s*(?:&|\/|,|\band\b)\s*/i)
    .map((part) =>
      part
        .replace(/^(?:Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, "")
        .trim(),
    )
    .filter((name) => name.length >= 4 && name.includes(" "));

  return Array.from(new Set(parts));
}

export function findClubsByAdvisor(
  advisorName: string,
  clubs: readonly ClubRecord[],
  excludeClubId?: string,
): ClubRecord[] {
  const needle = advisorName.trim().toLowerCase();
  if (!needle) return [];

  return clubs.filter((club) => {
    if (excludeClubId && club.Club_ID === excludeClubId) {
      return false;
    }
    return club.Advisor_Name.toLowerCase().includes(needle);
  });
}

export interface RelatedRecordMatch {
  ref: HubRecordRef;
  reason: string;
  score: number;
}

function getRecordCorpus(ref: HubRecordRef): string {
  switch (ref.kind) {
    case "club":
      return [
        ref.record.Club_Name,
        ref.record.Category,
        ref.record.Advisor_Name,
        ref.record.Location_Room,
        cleanStudentDescription(ref.record.Description),
      ]
        .join(" ")
        .toLowerCase();
    case "pathway":
      return [
        ref.record.Program_Or_Course_Title,
        ref.record.Department,
        ref.record.Track_Type,
        ref.record.Prerequisites_And_Eligibility,
        ref.record.Description_And_Details,
      ]
        .join(" ")
        .toLowerCase();
    case "guide":
      return [
        ref.record.Task_Title,
        ref.record.Category,
        ref.record.Office_Or_Room,
        ref.record.Staff_Contact,
        ref.record.Step_By_Step_Process,
        ref.record.Key_Deadlines_Or_Rules,
      ]
        .join(" ")
        .toLowerCase();
    case "athletics":
      return [
        ref.record.Sport_Name,
        ref.record.Season,
        ref.record.School_Scope,
        ref.record.Levels_Offered,
        ref.record.Tryout_And_Eligibility,
        ref.record.Schedule_And_Info,
      ]
        .join(" ")
        .toLowerCase();
    case "keyDate":
      return [
        ref.record.Title,
        ref.record.Category,
        ref.record.Display_Date,
        ref.record.Details,
      ]
        .join(" ")
        .toLowerCase();
    case "study":
      return [
        ref.record.Course_Name,
        ref.record.Department,
        ref.record.Resource_Title,
        ref.record.Resource_Type,
        ref.record.Student_Tips_And_Advice,
      ]
        .join(" ")
        .toLowerCase();
  }
}

export function isAthleticsRegistrationGuide(
  guide: StudentActionGuideRecord,
): boolean {
  const blob = `${guide.Task_Title} ${guide.Category}`.toLowerCase();
  return /\b(athletics|sports tryouts?|sports registration)\b/i.test(blob);
}

function isVarsityClub(club: ClubRecord): boolean {
  return /\bvarsity club\b/i.test(club.Club_Name);
}

/**
 * Dynamically discovers related clubs, athletics teams, academic pathways, study resources,
 * key dates, and student action guides from the live dataset.
 */
export function findRelatedRecords(
  target: HubRecordRef,
  data: {
    clubs: readonly ClubRecord[];
    pathways: readonly AcademicPathwayRecord[];
    guides: readonly StudentActionGuideRecord[];
    athletics?: readonly AthleticsRecord[];
    keyDates?: readonly KeyDateRecord[];
    studyVault?: readonly StudyResourceRecord[];
  },
  limit = 4,
): RelatedRecordMatch[] {
  const targetId = getRecordId(target);
  const targetCorpus = getRecordCorpus(target);

  const candidates: HubRecordRef[] = [
    ...data.guides.map((record): HubRecordRef => ({ kind: "guide", record })),
    ...data.pathways.map(
      (record): HubRecordRef => ({ kind: "pathway", record }),
    ),
    ...(data.studyVault ?? []).map(
      (record): HubRecordRef => ({ kind: "study", record }),
    ),
    ...(data.keyDates ?? []).map(
      (record): HubRecordRef => ({ kind: "keyDate", record }),
    ),
    ...(data.athletics ?? []).map(
      (record): HubRecordRef => ({ kind: "athletics", record }),
    ),
    ...data.clubs.map((record): HubRecordRef => ({ kind: "club", record })),
  ];

  const matches: RelatedRecordMatch[] = [];

  for (const candidate of candidates) {
    const candidateId = getRecordId(candidate);
    if (candidateId === targetId) continue;

    const candidateCorpus = getRecordCorpus(candidate);
    let score = 0;
    let reason = "";

    // 1. Community Service & Volunteer Hours <-> NHS / Bookstore / Interact
    const isCommunityServicePair =
      (targetCorpus.includes("community service") ||
        targetCorpus.includes("252a") ||
        targetCorpus.includes("nhs")) &&
      (candidateCorpus.includes("community service") ||
        candidateCorpus.includes("252a") ||
        candidateId === "CLB-045" ||
        candidateId === "CLB-012" ||
        candidateId === "CLB-031" ||
        candidateId === "ACT-002");

    if (isCommunityServicePair) {
      if (targetId === "ACT-002" && candidateId === "CLB-045") {
        score += 30;
        reason = "Requires 30+ community service hours (Room 252A)";
      } else if (targetId === "CLB-045" && candidateId === "ACT-002") {
        score += 30;
        reason = "Step-by-step guide for NHS community service hours";
      } else if (
        targetId === "ACT-002" &&
        (candidateId === "CLB-012" || candidateId === "CLB-031")
      ) {
        score += 24;
        reason = "Referenced in guide as an approved service initiative";
      } else if (
        (targetId === "CLB-012" || targetId === "CLB-031") &&
        candidateId === "ACT-002"
      ) {
        score += 24;
        reason = "How to log & submit volunteer service hours";
      }
    }

    // 2. Course Acceleration & Schedule Consultation <-> Acceleration Policy & Program of Studies
    if (
      (targetCorpus.includes("acceleration") ||
        targetCorpus.includes("program of studies")) &&
      (candidateCorpus.includes("acceleration") ||
        candidateCorpus.includes("program of studies"))
    ) {
      if (
        (targetId === "ACT-004" && candidateId === "ACD-001") ||
        (targetId === "ACD-001" && candidateId === "ACT-004")
      ) {
        score += 30;
        reason = "Paired acceleration policy & counseling consultation guide";
      } else if (
        (targetId === "ACT-004" && candidateId === "ACD-005") ||
        (targetId === "ACD-005" && candidateId === "ACT-004") ||
        (targetId === "ACD-001" && candidateId === "ACD-005") ||
        (targetId === "ACD-005" && candidateId === "ACD-001")
      ) {
        score += 20;
        reason = "Master course sequences & prerequisites catalog";
      }
    }

    // 3. Mental Health & Wellness Guide <-> Sources of Strength (CLB-051)
    if (
      (targetId === "ACT-005" && candidateId === "CLB-051") ||
      (targetId === "CLB-051" && candidateId === "ACT-005")
    ) {
      score += 32;
      reason = "Peer wellness program & MHS Counseling support access";
    }

    // 4. Social Studies Pathways (ACD-002, ACD-003) <-> Social Studies Clubs (Model UN, Mock Trial, Military History, ASI)
    if (
      (target.kind === "pathway" &&
        target.record.Department.toLowerCase().includes("social studies") &&
        candidate.kind === "club" &&
        (candidateCorpus.includes("social studies wing") ||
          candidateId === "CLB-040" ||
          candidateId === "CLB-041" ||
          candidateId === "CLB-042" ||
          candidateId === "CLB-008")) ||
      (candidate.kind === "pathway" &&
        candidate.record.Department.toLowerCase().includes("social studies") &&
        target.kind === "club" &&
        (targetCorpus.includes("social studies wing") ||
          targetId === "CLB-040" ||
          targetId === "CLB-041" ||
          targetId === "CLB-042" ||
          targetId === "CLB-008"))
    ) {
      score += 18;
      reason = reason || "Connected Social Studies pathway & competition team";
    }

    // 5. Shared Faculty Advisor between two clubs
    if (target.kind === "club" && candidate.kind === "club") {
      const targetAdvisors = extractAdvisorNames(target.record.Advisor_Name);
      const candAdvisors = extractAdvisorNames(candidate.record.Advisor_Name);
      const sharedAdvisor = targetAdvisors.find((a) =>
        candAdvisors.some((ca) => ca.toLowerCase() === a.toLowerCase()),
      );
      if (sharedAdvisor) {
        score += 16;
        reason = reason || `Also advised by ${sharedAdvisor}`;
      } else if (target.record.Category === candidate.record.Category) {
        score += 6;
        reason = reason || `More in ${target.record.Category}`;
      }
    }

    // 6. Same Department between two pathways
    if (
      target.kind === "pathway" &&
      candidate.kind === "pathway" &&
      target.record.Department === candidate.record.Department
    ) {
      score += 22;
      reason = reason || `Same department (${target.record.Department})`;
    }

    // 7. PMHS Athletics <-> Athletics Registration Guide, Varsity Club & Same-Season Sports
    if (target.kind === "athletics") {
      if (
        candidate.kind === "guide" &&
        isAthleticsRegistrationGuide(candidate.record)
      ) {
        score += 36;
        reason = "Step-by-step physical, registration & tryout checklist";
      } else if (candidate.kind === "club" && isVarsityClub(candidate.record)) {
        score += 26;
        reason = "Student-athlete leadership & sports community service";
      } else if (
        candidate.kind === "athletics" &&
        candidate.record.Season.trim().toLowerCase() ===
          target.record.Season.trim().toLowerCase()
      ) {
        const sameScope =
          candidate.record.School_Scope.trim().toLowerCase() ===
          target.record.School_Scope.trim().toLowerCase();
        score += sameScope ? 14 : 10;
        reason = reason || `Also in ${target.record.Season} season`;
      }
    } else if (
      target.kind === "guide" &&
      isAthleticsRegistrationGuide(target.record)
    ) {
      if (candidate.kind === "club" && isVarsityClub(candidate.record)) {
        score += 28;
        reason = "Student-athlete leadership & sports community service";
      } else if (candidate.kind === "athletics") {
        score += 12;
        reason = `${candidate.record.Season} PMHS athletics team`;
      }
    } else if (target.kind === "club" && isVarsityClub(target.record)) {
      if (
        candidate.kind === "guide" &&
        isAthleticsRegistrationGuide(candidate.record)
      ) {
        score += 32;
        reason = "Official athletics physical, registration & tryout checklist";
      } else if (candidate.kind === "athletics") {
        score += 12;
        reason = `${candidate.record.Season} PMHS athletics team`;
      }
    }

    // 8. Study Vault <-> Matching Department Academic Pathways & Exam Key Dates
    if (target.kind === "study") {
      const targetDept = target.record.Department.trim().toLowerCase();
      if (
        candidate.kind === "pathway" &&
        candidate.record.Department.trim().toLowerCase() === targetDept
      ) {
        const courseWords = target.record.Course_Name.toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length >= 4);
        const mentionsCourse = courseWords.some((w) =>
          candidateCorpus.includes(w),
        );
        score += mentionsCourse ? 34 : 26;
        reason = `Matching ${target.record.Department} course sequence`;
      } else if (candidate.kind === "keyDate") {
        const isRegentsStudy = /\bregents\b/i.test(target.record.Course_Name);
        const isApStudy = /\bap\b/i.test(target.record.Course_Name);
        if (isRegentsStudy && /\bregents\b/i.test(candidate.record.Title)) {
          score += 22;
          reason = `Upcoming ${candidate.record.Display_Date} Regents window`;
        } else if (isApStudy && /\bap\b/i.test(candidate.record.Title)) {
          score += 22;
          reason = `Upcoming ${candidate.record.Display_Date} AP exam window`;
        }
      } else if (
        candidate.kind === "study" &&
        candidate.record.Department.trim().toLowerCase() === targetDept
      ) {
        score += 10;
        reason = `More ${target.record.Department} study resources`;
      }
    } else if (target.kind === "pathway" && candidate.kind === "study") {
      if (
        candidate.record.Department.trim().toLowerCase() ===
        target.record.Department.trim().toLowerCase()
      ) {
        score += 20;
        reason = reason || `Moderated ${target.record.Department} study resource`;
      }
    }

    // 9. Key Dates <-> Exam Study Vault, Course Selection & Sports Registration Guides
    if (target.kind === "keyDate") {
      const titleLower = target.record.Title.toLowerCase();
      if (titleLower.includes("regents")) {
        if (
          candidate.kind === "study" &&
          /\bregents\b/i.test(candidate.record.Course_Name)
        ) {
          score += 30;
          reason = "Moderated Regents exam archive & study tips";
        }
      } else if (/\bap\b/i.test(titleLower)) {
        if (
          candidate.kind === "study" &&
          /\bap\b/i.test(candidate.record.Course_Name)
        ) {
          score += 28;
          reason = "Moderated AP practice bank & FRQ tips";
        }
      }

      if (titleLower.includes("course selection")) {
        if (
          candidate.kind === "guide" &&
          candidateCorpus.includes("course selection")
        ) {
          score += 32;
          reason = "Step-by-step course selection & acceleration consultation";
        } else if (
          candidate.kind === "pathway" &&
          candidateCorpus.includes("program of studies")
        ) {
          score += 26;
          reason = "Master PCSD Program of Studies & course sequences";
        }
      }

      if (titleLower.includes("sports registration")) {
        if (
          candidate.kind === "guide" &&
          isAthleticsRegistrationGuide(candidate.record)
        ) {
          score += 36;
          reason = "Step-by-step athletics registration & medical clearance";
        } else if (
          candidate.kind === "athletics" &&
          candidate.record.Season.trim().toLowerCase() === "spring"
        ) {
          score += 14;
          reason = "Spring PMHS athletics team";
        }
      }
    }

    if (score > 0) {
      matches.push({
        ref: candidate,
        reason: reason || `Related ${KIND_LABEL[candidate.kind]}`,
        score,
      });
    }
  }

  return matches
    .sort(
      (a, b) =>
        b.score - a.score ||
        getRecordTitle(a.ref).localeCompare(getRecordTitle(b.ref)),
    )
    .slice(0, limit);
}
