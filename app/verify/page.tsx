import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BookMarked,
  Calendar,
  Compass,
  GraduationCap,
  Trophy,
  Users,
} from "lucide-react";
import { DataPreviewTable } from "@/components/hub/DataPreviewTable";
import { MetricCard } from "@/components/hub/MetricCard";
import { StatusBanner } from "@/components/hub/StatusBanner";
import { maskSpreadsheetId, tallyByField } from "@/lib/format";
import { getActiveSpreadsheetId, getAllHubData } from "@/lib/sheets";
import {
  ATHLETICS_COLUMNS,
  CLUB_COLUMNS,
  GUIDE_COLUMNS,
  KEY_DATES_COLUMNS,
  PATHWAY_COLUMNS,
  STUDY_VAULT_COLUMNS,
} from "@/types/hub";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Admin Sync Diagnostics (/verify) · PMHS Viking Hub",
  description:
    "Internal live Google Sheets CMS schema and sync verification diagnostics for PMHS Viking Hub maintainers.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function VerifyPage() {
  const { clubs, pathways, guides, athletics, keyDates, studyVault, fetchedAt } =
    await getAllHubData();
  const maskedSpreadsheetId = maskSpreadsheetId(getActiveSpreadsheetId());

  const clubCategories = tallyByField(clubs, (c) => c.Category);
  const athleticsSeasons = tallyByField(athletics, (a) => a.Season);
  const athleticsScopes = tallyByField(athletics, (a) => a.School_Scope);
  const pathwayTracks = tallyByField(pathways, (p) => p.Track_Type);
  const pathwayDepartments = tallyByField(pathways, (p) => p.Department);
  const guideCategories = tallyByField(guides, (g) => g.Category);
  const keyDateCategories = tallyByField(keyDates, (k) => k.Category);
  const studyDepartments = tallyByField(studyVault, (s) => s.Department);
  const studyTypes = tallyByField(studyVault, (s) => s.Resource_Type);

  const totalRecords =
    clubs.length +
    athletics.length +
    pathways.length +
    guides.length +
    keyDates.length +
    studyVault.length;

  return (
    <main className="min-h-screen bg-surface py-8 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-navy/15 bg-white px-3.5 py-2 text-xs font-bold text-navy shadow-2xs transition hover:border-gold hover:bg-gold-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Viking Hub Portal</span>
          </Link>
        </div>

        <StatusBanner
          fetchedAt={fetchedAt}
          spreadsheetId={maskedSpreadsheetId}
          totalRecords={totalRecords}
        />

        <section aria-label="Live Sheet Metric Summary">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            <MetricCard
              tabName="Clubs_Directory"
              label="Clubs Directory"
              count={clubs.length}
              expectedCount={58}
              columnCount={CLUB_COLUMNS.length}
              categoryHeading="Detected Categories"
              categories={clubCategories}
              icon={<Users className="h-5 w-5" />}
              anchorHref="#clubs-preview"
            />

            <MetricCard
              tabName="Athletics_Directory"
              label="PMHS Athletics"
              count={athletics.length}
              expectedCount={30}
              columnCount={ATHLETICS_COLUMNS.length}
              categoryHeading="Detected Seasons"
              categories={athleticsSeasons}
              secondarySummary={`Scope split: ${athleticsScopes.map((s) => `${s.name} (${s.count})`).join(" · ")}`}
              icon={<Trophy className="h-5 w-5" />}
              anchorHref="#athletics-preview"
            />

            <MetricCard
              tabName="Academic_Pathways"
              label="Academic Pathways"
              count={pathways.length}
              expectedCount={11}
              columnCount={PATHWAY_COLUMNS.length}
              categoryHeading="Detected Track Types"
              categories={pathwayTracks}
              secondarySummary={`Across ${pathwayDepartments.length} unique departments: ${pathwayDepartments.map((d) => d.name).join(" · ")}`}
              icon={<GraduationCap className="h-5 w-5" />}
              anchorHref="#pathways-preview"
            />

            <MetricCard
              tabName="Student_Action_Guides"
              label="Student Action Guides"
              count={guides.length}
              expectedCount={9}
              columnCount={GUIDE_COLUMNS.length}
              categoryHeading="Detected Categories"
              categories={guideCategories}
              icon={<Compass className="h-5 w-5" />}
              anchorHref="#guides-preview"
            />

            <MetricCard
              tabName="Key_Dates"
              label="2026–2027 Key Dates"
              count={keyDates.length}
              expectedCount={15}
              columnCount={KEY_DATES_COLUMNS.length}
              categoryHeading="Detected Categories"
              categories={keyDateCategories}
              icon={<Calendar className="h-5 w-5" />}
              anchorHref="#key-dates-preview"
            />

            <MetricCard
              tabName="Study_Vault"
              label="Student Study Vault"
              count={studyVault.length}
              expectedCount={12}
              columnCount={STUDY_VAULT_COLUMNS.length}
              categoryHeading="Detected Departments"
              categories={studyDepartments}
              secondarySummary={`Resource types: ${studyTypes.map((t) => `${t.name} (${t.count})`).join(" · ")}`}
              icon={<BookMarked className="h-5 w-5" />}
              anchorHref="#study-vault-preview"
            />
          </div>
        </section>

        <div className="space-y-8">
          <DataPreviewTable
            id="clubs-preview"
            tabName="Clubs_Directory"
            title="Clubs Directory — Live Parsed Records"
            description="Complete live CSV feed mapped to ClubRecord (all 10 columns)."
            columns={CLUB_COLUMNS}
            rows={clubs}
            idField="Club_ID"
            badgeColumns={["Category", "Data_Status"]}
          />

          <DataPreviewTable
            id="athletics-preview"
            tabName="Athletics_Directory"
            title="PMHS Athletics Directory — Live Parsed Records"
            description="Complete live CSV feed mapped to AthleticsRecord (all 9 columns)."
            columns={ATHLETICS_COLUMNS}
            rows={athletics}
            idField="Sport_ID"
            badgeColumns={["Season", "School_Scope"]}
          />

          <DataPreviewTable
            id="pathways-preview"
            tabName="Academic_Pathways"
            title="Academic Pathways — Live Parsed Records"
            description="Complete live CSV feed mapped to AcademicPathwayRecord (all 8 columns)."
            columns={PATHWAY_COLUMNS}
            rows={pathways}
            idField="Pathway_ID"
            badgeColumns={["Track_Type", "Grade_Levels"]}
          />

          <DataPreviewTable
            id="guides-preview"
            tabName="Student_Action_Guides"
            title="Student Action Guides — Live Parsed Records"
            description="Complete live CSV feed mapped to StudentActionGuideRecord (all 9 columns)."
            columns={GUIDE_COLUMNS}
            rows={guides}
            idField="Guide_ID"
            badgeColumns={["Category", "Target_Audience"]}
          />

          <DataPreviewTable
            id="key-dates-preview"
            tabName="Key_Dates"
            title="2026–2027 Key Dates — Live Parsed Records"
            description="Complete live CSV feed mapped to KeyDateRecord (all 8 columns)."
            columns={KEY_DATES_COLUMNS}
            rows={keyDates}
            idField="Event_ID"
            badgeColumns={["Category", "Display_Date"]}
          />

          <DataPreviewTable
            id="study-vault-preview"
            tabName="Study_Vault"
            title="Student Study Vault — Live Parsed Records"
            description="Complete live CSV feed mapped to StudyResourceRecord (all 9 columns)."
            columns={STUDY_VAULT_COLUMNS}
            rows={studyVault}
            idField="Resource_ID"
            badgeColumns={["Department", "Resource_Type"]}
          />
        </div>
      </div>
    </main>
  );
}
