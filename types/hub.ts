export interface ClubRecord {
  Club_ID: string;
  Club_Name: string;
  Category: string;
  Advisor_Name: string;
  Meeting_Schedule: string;
  Location_Room: string;
  Description: string;
  Data_Status: string;
  Official_Source_URL: string;
  Last_Verified: string;
}

export interface AcademicPathwayRecord {
  Pathway_ID: string;
  Department: string;
  Program_Or_Course_Title: string;
  Grade_Levels: string;
  Track_Type: string;
  Prerequisites_And_Eligibility: string;
  Description_And_Details: string;
  Official_Source_URL: string;
}

export interface StudentActionGuideRecord {
  Guide_ID: string;
  Task_Title: string;
  Category: string;
  Target_Audience: string;
  Office_Or_Room: string;
  Staff_Contact: string;
  Step_By_Step_Process: string;
  Key_Deadlines_Or_Rules: string;
  Official_URL: string;
}

export interface AthleticsRecord {
  Sport_ID: string;
  Sport_Name: string;
  Season: string;
  School_Scope: string;
  Levels_Offered: string;
  Tryout_And_Eligibility: string;
  Schedule_And_Info: string;
  Official_Source_URL: string;
  Last_Verified: string;
}

export interface KeyDateRecord {
  Event_ID: string;
  Title: string;
  Category: string;
  Start_Date: string;
  End_Date: string;
  Display_Date: string;
  Details: string;
  Official_URL: string;
}

export interface StudyResourceRecord {
  Resource_ID: string;
  Course_Name: string;
  Department: string;
  Resource_Title: string;
  Resource_Type: string;
  Student_Tips_And_Advice: string;
  Resource_URL: string;
  Contributor_Role: string;
  Last_Verified: string;
}

export interface HubDataPayload {
  clubs: ClubRecord[];
  pathways: AcademicPathwayRecord[];
  guides: StudentActionGuideRecord[];
  athletics: AthleticsRecord[];
  keyDates: KeyDateRecord[];
  studyVault: StudyResourceRecord[];
  fetchedAt: string;
}

export type SheetTabName =
  | "Clubs_Directory"
  | "Academic_Pathways"
  | "Student_Action_Guides"
  | "Athletics_Directory"
  | "Key_Dates"
  | "Study_Vault";

export const CLUB_COLUMNS = [
  "Club_ID",
  "Club_Name",
  "Category",
  "Advisor_Name",
  "Meeting_Schedule",
  "Location_Room",
  "Description",
  "Data_Status",
  "Official_Source_URL",
  "Last_Verified",
] as const satisfies readonly (keyof ClubRecord)[];

export const PATHWAY_COLUMNS = [
  "Pathway_ID",
  "Department",
  "Program_Or_Course_Title",
  "Grade_Levels",
  "Track_Type",
  "Prerequisites_And_Eligibility",
  "Description_And_Details",
  "Official_Source_URL",
] as const satisfies readonly (keyof AcademicPathwayRecord)[];

export const GUIDE_COLUMNS = [
  "Guide_ID",
  "Task_Title",
  "Category",
  "Target_Audience",
  "Office_Or_Room",
  "Staff_Contact",
  "Step_By_Step_Process",
  "Key_Deadlines_Or_Rules",
  "Official_URL",
] as const satisfies readonly (keyof StudentActionGuideRecord)[];

export const ATHLETICS_COLUMNS = [
  "Sport_ID",
  "Sport_Name",
  "Season",
  "School_Scope",
  "Levels_Offered",
  "Tryout_And_Eligibility",
  "Schedule_And_Info",
  "Official_Source_URL",
  "Last_Verified",
] as const satisfies readonly (keyof AthleticsRecord)[];

export const KEY_DATES_COLUMNS = [
  "Event_ID",
  "Title",
  "Category",
  "Start_Date",
  "End_Date",
  "Display_Date",
  "Details",
  "Official_URL",
] as const satisfies readonly (keyof KeyDateRecord)[];

export const STUDY_VAULT_COLUMNS = [
  "Resource_ID",
  "Course_Name",
  "Department",
  "Resource_Title",
  "Resource_Type",
  "Student_Tips_And_Advice",
  "Resource_URL",
  "Contributor_Role",
  "Last_Verified",
] as const satisfies readonly (keyof StudyResourceRecord)[];

// Compile-time exhaustiveness assertions: ensure every interface key is listed in its column array.
type AssertAllKeys<T, Cols extends readonly (keyof T)[]> = Exclude<
  keyof T,
  Cols[number]
> extends never
  ? true
  : never;

const _assertClubColumns: AssertAllKeys<ClubRecord, typeof CLUB_COLUMNS> = true;
const _assertPathwayColumns: AssertAllKeys<
  AcademicPathwayRecord,
  typeof PATHWAY_COLUMNS
> = true;
const _assertGuideColumns: AssertAllKeys<
  StudentActionGuideRecord,
  typeof GUIDE_COLUMNS
> = true;
const _assertAthleticsColumns: AssertAllKeys<
  AthleticsRecord,
  typeof ATHLETICS_COLUMNS
> = true;
const _assertKeyDateColumns: AssertAllKeys<
  KeyDateRecord,
  typeof KEY_DATES_COLUMNS
> = true;
const _assertStudyVaultColumns: AssertAllKeys<
  StudyResourceRecord,
  typeof STUDY_VAULT_COLUMNS
> = true;
void _assertClubColumns;
void _assertPathwayColumns;
void _assertGuideColumns;
void _assertAthleticsColumns;
void _assertKeyDateColumns;
void _assertStudyVaultColumns;
