"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import { AdminMaintenanceModal } from "@/components/hub/AdminMaintenanceModal";
import { CommandSearchModal } from "@/components/hub/CommandSearchModal";
import { HeroSection, type QuickChipItem } from "@/components/hub/HeroSection";
import { Navbar } from "@/components/hub/Navbar";
import { OverviewDashboard } from "@/components/hub/OverviewDashboard";
import { RecordPreviewDrawer } from "@/components/hub/RecordPreviewDrawer";
import { ClubsView } from "@/components/hub/views/ClubsView";
import { GuidesView } from "@/components/hub/views/GuidesView";
import { PathfinderView } from "@/components/hub/views/PathfinderView";
import { PathwaysView } from "@/components/hub/views/PathwaysView";
import { formatEasternTimestamp, parseGuideSteps } from "@/lib/format";
import {
  findRecordById,
  formatActivitiesHash,
  formatPathfinderHash,
  formatPathwaysHash,
  formatRecordHash,
  getRecordId,
  KIND_TO_VIEW,
  parseHubHash,
  type ActivitiesMode,
  type HubRecordRef,
  type HubView,
  type PathwaysMode,
} from "@/lib/hub-records";
import {
  DEFAULT_PATHFINDER_TOPIC,
  isPathfinderTopicSlug,
  type PathfinderTopicSlug,
} from "@/lib/pathfinder";
import {
  buildSearchIndex,
  QUICK_SEARCHES,
  searchHub,
} from "@/lib/search";
import type { HubDataPayload } from "@/types/hub";

interface HubShellProps {
  data: HubDataPayload;
}

export function HubShell({ data }: HubShellProps) {
  const { clubs, pathways, guides, athletics, keyDates, studyVault, fetchedAt } =
    data;

  const [activeView, setActiveView] = useState<HubView>("overview");
  const [pathfinderTopic, setPathfinderTopic] = useState<PathfinderTopicSlug>(
    DEFAULT_PATHFINDER_TOPIC,
  );
  const [pathfinderQuery, setPathfinderQuery] = useState<string>("");
  const [activitiesMode, setActivitiesMode] = useState<ActivitiesMode>("clubs");
  const [selectedClubCategory, setSelectedClubCategory] =
    useState<string>("ALL");
  const [clubFilterQuery, setClubFilterQuery] = useState<string>("");
  const [selectedPathwayTrack, setSelectedPathwayTrack] =
    useState<string>("ALL");
  const [pathwaysMode, setPathwaysMode] = useState<PathwaysMode>("browse");
  const [selectedGuideCategory, setSelectedGuideCategory] =
    useState<string>("ALL");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [previewRecord, setPreviewRecord] = useState<HubRecordRef | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const pendingScrollTargetRef = useRef<string | null>(null);

  const searchIndex = useMemo(
    () =>
      buildSearchIndex({
        clubs,
        pathways,
        guides,
        athletics,
        keyDates,
        studyVault,
      }),
    [clubs, pathways, guides, athletics, keyDates, studyVault],
  );

  const totalGuideSteps = useMemo(
    () =>
      guides.reduce(
        (sum, guide) =>
          sum + parseGuideSteps(guide.Step_By_Step_Process).steps.length,
        0,
      ),
    [guides],
  );

  // Filter quick-jump chips to those that match >= 1 live record
  const liveQuickChips = useMemo<QuickChipItem[]>(
    () =>
      QUICK_SEARCHES.filter(
        (chip) => searchHub(searchIndex, chip.query).length > 0,
      ),
    [searchIndex],
  );

  const pushHash = useCallback((targetHash: string, scrollTop = true) => {
    if (typeof window === "undefined") return;
    const nextUrl = `${window.location.pathname}${window.location.search}${targetHash}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, "", nextUrl);
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const selectView = useCallback(
    (view: HubView) => {
      setActiveView(view);
      setPreviewRecord(null);
      if (view === "pathfinder") {
        const targetHash = formatPathfinderHash({
          topic: pathfinderQuery.trim() ? null : pathfinderTopic,
          query: pathfinderQuery.trim() || null,
          recordId: null,
        });
        pushHash(targetHash);
        return;
      }
      if (view === "clubs") {
        setActivitiesMode("clubs");
        pushHash("#clubs");
        return;
      }
      if (view === "pathways") {
        setPathwaysMode("browse");
        pushHash("#pathways");
        return;
      }
      pushHash(view === "overview" ? "" : `#${view}`);
    },
    [pathfinderQuery, pathfinderTopic, pushHash],
  );

  const handleSelectActivitiesMode = useCallback(
    (nextMode: ActivitiesMode) => {
      setActivitiesMode(nextMode);
      setPreviewRecord(null);
      pushHash(formatActivitiesHash({ mode: nextMode, recordId: null }), false);
    },
    [pushHash],
  );

  const handleOpenAthletics = useCallback(() => {
    setActiveView("clubs");
    setActivitiesMode("athletics");
    setPreviewRecord(null);
    pushHash(formatActivitiesHash({ mode: "athletics", recordId: null }));
  }, [pushHash]);

  const handleSelectPathwaysMode = useCallback(
    (nextMode: PathwaysMode) => {
      setPathwaysMode(nextMode);
      setPreviewRecord(null);
      pushHash(formatPathwaysHash({ mode: nextMode, recordId: null }), false);
    },
    [pushHash],
  );

  const handleOpenCoursePlanner = useCallback(() => {
    setActiveView("pathways");
    setPathwaysMode("planner");
    setPreviewRecord(null);
    pushHash(formatPathwaysHash({ mode: "planner", recordId: null }));
  }, [pushHash]);

  const handleOpenStudyVault = useCallback(() => {
    setActiveView("pathways");
    setPathwaysMode("study");
    setPreviewRecord(null);
    pushHash(formatPathwaysHash({ mode: "study", recordId: null }));
  }, [pushHash]);

  const handleOpenKeyDates = useCallback(() => {
    setPreviewRecord(null);
    if (activeView === "overview") {
      if (typeof window !== "undefined") {
        document
          .getElementById("key-dates-section")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    pendingScrollTargetRef.current = "key-dates-section";
    setActiveView("overview");
    pushHash("", false);
  }, [activeView, pushHash]);

  useEffect(() => {
    if (activeView !== "overview") return;
    const targetId = pendingScrollTargetRef.current;
    if (!targetId) return;
    pendingScrollTargetRef.current = null;
    const frameId = window.requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [activeView]);

  const handleOpenPathfinder = useCallback(
    (topicSlug?: PathfinderTopicSlug) => {
      const resolvedTopic = topicSlug ?? DEFAULT_PATHFINDER_TOPIC;
      setPathfinderQuery("");
      setPathfinderTopic(resolvedTopic);
      setActiveView("pathfinder");
      setPreviewRecord(null);
      pushHash(
        formatPathfinderHash({
          topic: resolvedTopic,
          query: null,
          recordId: null,
        }),
      );
    },
    [pushHash],
  );

  const handleSelectPathfinderTopic = useCallback(
    (slug: PathfinderTopicSlug) => {
      setPathfinderQuery("");
      setPathfinderTopic(slug);
      setPreviewRecord(null);
      pushHash(
        formatPathfinderHash({ topic: slug, query: null, recordId: null }),
        false,
      );
    },
    [pushHash],
  );

  const handlePathfinderQueryChange = useCallback(
    (nextQuery: string) => {
      setPathfinderQuery(nextQuery);
      if (typeof window !== "undefined") {
        const trimmed = nextQuery.trim();
        const nextHash = formatPathfinderHash({
          topic: trimmed ? null : pathfinderTopic,
          query: trimmed || null,
          recordId: null,
        });
        // Use replaceState (never pushState) while typing so Back button history stays clean
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${nextHash}`,
        );
      }
    },
    [pathfinderTopic],
  );

  const handleSelectClubCategoryFromOverview = useCallback(
    (category: string) => {
      setSelectedClubCategory(category);
      setActivitiesMode("clubs");
      setActiveView("clubs");
      setPreviewRecord(null);
      pushHash("#clubs");
    },
    [pushHash],
  );

  const handleSelectPathwayTrackFromOverview = useCallback(
    (track: string) => {
      setSelectedPathwayTrack(track);
      setPathwaysMode("browse");
      setActiveView("pathways");
      setPreviewRecord(null);
      pushHash("#pathways");
    },
    [pushHash],
  );

  const handleSelectGuideCategoryFromOverview = useCallback(
    (category: string) => {
      setSelectedGuideCategory(category);
      setActiveView("guides");
      setPreviewRecord(null);
      pushHash("#guides");
    },
    [pushHash],
  );

  const handleFilterClubsByAdvisor = useCallback((advisorName: string) => {
    setSelectedClubCategory("ALL");
    setClubFilterQuery(advisorName);
    setActivitiesMode("clubs");
    setPreviewRecord(null);
    setActiveView("clubs");
    if (typeof window !== "undefined") {
      const nextUrl = `${window.location.pathname}${window.location.search}#clubs`;
      window.history.replaceState(null, "", nextUrl);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const openSearch = useCallback((initialQuery = "") => {
    setPreviewRecord(null);
    setAdminModalOpen(false);
    setSearchQuery(initialQuery);
    setSearchOpen(true);
  }, []);

  const openAdminModal = useCallback(() => {
    setSearchOpen(false);
    setPreviewRecord(null);
    setAdminModalOpen(true);
  }, []);

  const handleSelectRecord = useCallback(
    (
      ref: HubRecordRef,
      options?: {
        preservePathfinder?: boolean;
        preservePathwaysPlanner?: boolean;
      },
    ) => {
      const wasDrawerAlreadyOpen = previewRecord !== null;
      const stayInPathfinder =
        Boolean(options?.preservePathfinder) ||
        (wasDrawerAlreadyOpen && activeView === "pathfinder");
      const stayInPlanner =
        !stayInPathfinder &&
        (Boolean(options?.preservePathwaysPlanner) ||
          (wasDrawerAlreadyOpen &&
            activeView === "pathways" &&
            pathwaysMode === "planner"));

      if (!stayInPathfinder && !stayInPlanner) {
        const targetView = KIND_TO_VIEW[ref.kind];
        setActiveView(targetView);
        if (targetView === "pathways") {
          setPathwaysMode(ref.kind === "study" ? "study" : "browse");
        }
        if (targetView === "clubs") {
          setActivitiesMode(ref.kind === "athletics" ? "athletics" : "clubs");
        }
      }
      setSearchOpen(false);
      setAdminModalOpen(false);
      setPreviewRecord(ref);

      if (typeof window !== "undefined") {
        const trimmedQuery = pathfinderQuery.trim();
        const recordHash = stayInPathfinder
          ? formatPathfinderHash({
              topic: trimmedQuery ? null : pathfinderTopic,
              query: trimmedQuery || null,
              recordId: getRecordId(ref),
            })
          : stayInPlanner
            ? formatPathwaysHash({
                mode: "planner",
                recordId: getRecordId(ref),
              })
            : formatRecordHash(ref);

        const nextUrl = `${window.location.pathname}${window.location.search}${recordHash}`;
        if (wasDrawerAlreadyOpen) {
          // Switching between related records inside an already-open drawer replaces the current drawer entry
          window.history.replaceState(null, "", nextUrl);
        } else if (window.location.hash !== recordHash) {
          // Opening a record from a closed drawer state pushes a history entry so mobile Back closes the drawer
          window.history.pushState(null, "", nextUrl);
        }
      }
    },
    [previewRecord, activeView, pathwaysMode, pathfinderQuery, pathfinderTopic],
  );

  const handleOpenRecordFromPathfinder = useCallback(
    (ref: HubRecordRef) => {
      handleSelectRecord(ref, { preservePathfinder: true });
    },
    [handleSelectRecord],
  );

  const handleOpenRecordFromPathways = useCallback(
    (ref: HubRecordRef) => {
      if (pathwaysMode === "planner") {
        handleSelectRecord(ref, { preservePathwaysPlanner: true });
        return;
      }
      handleSelectRecord(ref);
    },
    [handleSelectRecord, pathwaysMode],
  );

  const handleCloseDrawer = useCallback(() => {
    setPreviewRecord(null);
    if (typeof window !== "undefined") {
      const trimmedQuery = pathfinderQuery.trim();
      const baseHash =
        activeView === "pathfinder"
          ? formatPathfinderHash({
              topic: trimmedQuery ? null : pathfinderTopic,
              query: trimmedQuery || null,
              recordId: null,
            })
          : activeView === "pathways" &&
              (pathwaysMode === "planner" || pathwaysMode === "study")
            ? formatPathwaysHash({ mode: pathwaysMode, recordId: null })
            : activeView === "clubs" && activitiesMode === "athletics"
              ? formatActivitiesHash({ mode: "athletics", recordId: null })
              : activeView === "overview"
                ? ""
                : `#${activeView}`;

      const nextUrl = `${window.location.pathname}${window.location.search}${baseHash}`;
      // Replace the URL hash so closing via X / Esc / backdrop strips only ?id= without leaving a zombie drawer entry
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    activeView,
    activitiesMode,
    pathwaysMode,
    pathfinderQuery,
    pathfinderTopic,
  ]);

  // Sync URL hash & browser Back/Forward navigation (supports #view?id=RECORD_ID and #pathfinder?topic=... / ?q=...)
  useEffect(() => {
    function syncFromLocation() {
      const rawHash = window.location.hash.replace(/^#/, "").trim();

      // Allow skip-to-main-content focus anchor without resetting active tab
      if (rawHash === "hub-panel") {
        return;
      }

      const { view, recordId, topic, query, mode } = parseHubHash(
        window.location.hash,
      );

      if (view === "clubs" && mode === "athletics") {
        const matched = recordId
          ? findRecordById(
              { clubs, pathways, guides, athletics, keyDates, studyVault },
              recordId,
            )
          : null;

        setActiveView("clubs");
        setActivitiesMode("athletics");
        setPreviewRecord(matched);

        const cleanHash = formatActivitiesHash({
          mode: "athletics",
          recordId: matched ? getRecordId(matched) : null,
        });
        if (window.location.hash !== cleanHash) {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}${cleanHash}`,
          );
        }
        return;
      }

      if (view === "pathways" && (mode === "planner" || mode === "study")) {
        const matched = recordId
          ? findRecordById(
              { clubs, pathways, guides, athletics, keyDates, studyVault },
              recordId,
            )
          : null;

        setActiveView("pathways");
        setPathwaysMode(mode);
        setPreviewRecord(matched);

        const cleanHash = formatPathwaysHash({
          mode,
          recordId: matched ? getRecordId(matched) : null,
        });
        if (window.location.hash !== cleanHash) {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}${cleanHash}`,
          );
        }
        return;
      }

      if (view === "pathfinder") {
        const validTopic = isPathfinderTopicSlug(topic) ? topic : null;
        const matched = recordId
          ? findRecordById(
              { clubs, pathways, guides, athletics, keyDates, studyVault },
              recordId,
            )
          : null;

        setActiveView("pathfinder");
        if (query) {
          setPathfinderQuery(query);
        } else {
          setPathfinderQuery("");
          setPathfinderTopic(validTopic ?? DEFAULT_PATHFINDER_TOPIC);
        }
        setPreviewRecord(matched);

        const hasInvalidTopic = Boolean(topic && !validTopic);
        const hasInvalidId = Boolean(recordId && !matched);
        const hasNonCanonicalId = Boolean(
          matched && recordId && recordId !== getRecordId(matched),
        );

        if (hasInvalidTopic || hasInvalidId || hasNonCanonicalId) {
          const cleanHash = formatPathfinderHash({
            topic: query ? null : (validTopic ?? DEFAULT_PATHFINDER_TOPIC),
            query: query || null,
            recordId: matched ? getRecordId(matched) : null,
          });
          if (window.location.hash !== cleanHash) {
            window.history.replaceState(
              null,
              "",
              `${window.location.pathname}${window.location.search}${cleanHash}`,
            );
          }
        }
        return;
      }

      if (recordId) {
        const matched = findRecordById(
          { clubs, pathways, guides, athletics, keyDates, studyVault },
          recordId,
        );
        if (matched) {
          const targetView = KIND_TO_VIEW[matched.kind];
          const canonicalHash = formatRecordHash(matched);
          setActiveView(targetView);
          if (targetView === "pathways") {
            setPathwaysMode(matched.kind === "study" ? "study" : "browse");
          }
          if (targetView === "clubs") {
            setActivitiesMode(
              matched.kind === "athletics" ? "athletics" : "clubs",
            );
          }
          setPreviewRecord(matched);
          if (window.location.hash !== canonicalHash) {
            window.history.replaceState(
              null,
              "",
              `${window.location.pathname}${window.location.search}${canonicalHash}`,
            );
          }
          return;
        }
      }

      if (view) {
        const cleanHash = view === "overview" ? "" : `#${view}`;
        setActiveView(view);
        if (view === "pathways") {
          setPathwaysMode("browse");
        }
        if (view === "clubs") {
          setActivitiesMode("clubs");
        }
        setPreviewRecord(null);
        if (window.location.hash !== cleanHash) {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}${cleanHash}`,
          );
        }
        return;
      }

      // Unknown or empty hash: fall back cleanly to Overview and strip invalid hash fragments
      setActiveView("overview");
      setPreviewRecord(null);
      if (window.location.hash !== "") {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
      }
    }

    syncFromLocation();
    window.addEventListener("hashchange", syncFromLocation);
    window.addEventListener("popstate", syncFromLocation);
    return () => {
      window.removeEventListener("hashchange", syncFromLocation);
      window.removeEventListener("popstate", syncFromLocation);
    };
  }, [clubs, pathways, guides, athletics, keyDates, studyVault]);

  // Global keyboard shortcuts: ⌘K / Ctrl+K and "/"
  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if (adminModalOpen) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPreviewRecord(null);
        setSearchOpen((prev) => !prev);
        return;
      }

      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const target = event.target as HTMLElement | null;
        const tagName = target?.tagName?.toLowerCase();
        const isEditable =
          tagName === "input" ||
          tagName === "textarea" ||
          tagName === "select" ||
          target?.isContentEditable;

        if (!isEditable && !searchOpen) {
          event.preventDefault();
          setPreviewRecord(null);
          setSearchQuery("");
          setSearchOpen(true);
        }
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [searchOpen, adminModalOpen]);

  const easternTimestamp = formatEasternTimestamp(fetchedAt);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-surface text-slate-900">
        {/* Skip to Main Content Link for Keyboard Users */}
        <a
          href="#hub-panel"
          className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-navy focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-gold focus:shadow-lg"
        >
          Skip to main content
        </a>

        <Navbar
          activeView={activeView}
          onSelectView={selectView}
          onOpenSearch={() => openSearch("")}
          onOpenAdmin={openAdminModal}
          clubCount={clubs.length}
          athleticsCount={athletics.length}
          pathwayCount={pathways.length}
          guideCount={guides.length}
          fetchedAt={fetchedAt}
        />

        <main
          id="hub-panel"
          role="tabpanel"
          aria-labelledby={`hub-tab-${activeView}`}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          <motion.div
            key={activeView}
            initial={{ opacity: 1, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="space-y-8"
          >
            {activeView === "overview" && (
              <>
                <HeroSection
                  clubCount={clubs.length}
                  quickChips={liveQuickChips}
                  onOpenSearch={(q) => openSearch(q ?? "")}
                />
                <OverviewDashboard
                  clubs={clubs}
                  athletics={athletics}
                  pathways={pathways}
                  guides={guides}
                  keyDates={keyDates}
                  studyVaultCount={studyVault.length}
                  fetchedAt={fetchedAt}
                  onSelectView={selectView}
                  onOpenPathfinder={handleOpenPathfinder}
                  onOpenAthletics={handleOpenAthletics}
                  onOpenStudyVault={handleOpenStudyVault}
                  onSelectClubCategory={handleSelectClubCategoryFromOverview}
                  onSelectPathwayTrack={handleSelectPathwayTrackFromOverview}
                  onSelectGuideCategory={handleSelectGuideCategoryFromOverview}
                  onOpenRecord={handleSelectRecord}
                />
              </>
            )}

            {activeView === "pathfinder" && (
              <PathfinderView
                data={{ clubs, pathways, guides }}
                selectedTopic={pathfinderTopic}
                customQuery={pathfinderQuery}
                onSelectTopic={handleSelectPathfinderTopic}
                onCustomQueryChange={handlePathfinderQueryChange}
                onOpenRecord={handleOpenRecordFromPathfinder}
                onOpenSearch={(q) => openSearch(q ?? "")}
              />
            )}

            {activeView === "clubs" && (
              <ClubsView
                records={clubs}
                athletics={athletics}
                guides={guides}
                mode={activitiesMode}
                onModeChange={handleSelectActivitiesMode}
                selectedCategory={selectedClubCategory}
                onSelectCategory={setSelectedClubCategory}
                filterQuery={clubFilterQuery}
                onFilterQueryChange={setClubFilterQuery}
                onOpenRecord={handleSelectRecord}
                onOpenSearch={(q) => openSearch(q ?? "")}
              />
            )}

            {activeView === "pathways" && (
              <PathwaysView
                records={pathways}
                studyVault={studyVault}
                mode={pathwaysMode}
                onModeChange={handleSelectPathwaysMode}
                selectedTrack={selectedPathwayTrack}
                onSelectTrack={setSelectedPathwayTrack}
                onOpenRecord={handleOpenRecordFromPathways}
                onOpenSearch={(q) => openSearch(q ?? "")}
              />
            )}

            {activeView === "guides" && (
              <GuidesView
                records={guides}
                selectedCategory={selectedGuideCategory}
                onSelectCategory={setSelectedGuideCategory}
                onOpenRecord={handleSelectRecord}
                onOpenSearch={(q) => openSearch(q ?? "")}
              />
            )}
          </motion.div>
        </main>

        {/* Institutional Footer */}
        <footer className="no-print mt-12 border-t border-slate-200/80 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
                <ShieldCheck
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
                <span>PMHS Student &amp; Family Navigation Hub</span>
              </span>
              <span>·</span>
              <span>
                Live Google Sheet CMS (
                {clubs.length +
                  athletics.length +
                  pathways.length +
                  guides.length +
                  keyDates.length +
                  studyVault.length}{" "}
                records) · Synced {easternTimestamp} ET
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openAdminModal}
                aria-haspopup="dialog"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-gold/50 bg-gold-light px-3 py-1.5 font-bold text-navy-dark transition hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <Sparkles className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
                <span>How Maintenance &amp; Safety Works</span>
              </button>
            </div>
          </div>
        </footer>

        {/* Command-K Global Spotlight Search Modal */}
        <CommandSearchModal
          open={searchOpen}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onClose={() => setSearchOpen(false)}
          onSelectRecord={handleSelectRecord}
          onSelectView={selectView}
          onOpenCoursePlanner={handleOpenCoursePlanner}
          onOpenAthletics={handleOpenAthletics}
          onOpenKeyDates={handleOpenKeyDates}
          onOpenStudyVault={handleOpenStudyVault}
          searchIndex={searchIndex}
          quickChips={liveQuickChips}
          clubs={clubs}
          athletics={athletics}
          pathways={pathways}
          guides={guides}
          keyDates={keyDates}
          studyVault={studyVault}
        />

        {/* Shared Record Quick-Preview Slide-Over Drawer */}
        <RecordPreviewDrawer
          recordRef={previewRecord}
          data={{ clubs, pathways, guides, athletics, keyDates, studyVault }}
          onClose={handleCloseDrawer}
          onSelectRecord={handleSelectRecord}
          onFilterClubsByAdvisor={handleFilterClubsByAdvisor}
          onOpenSearch={() => openSearch("")}
        />

        {/* How Maintenance & Safety Works (Admin & CMS Info) Modal */}
        <AdminMaintenanceModal
          open={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
          clubCount={clubs.length}
          athleticsCount={athletics.length}
          pathwayCount={pathways.length}
          guideCount={guides.length}
          keyDateCount={keyDates.length}
          studyVaultCount={studyVault.length}
          totalGuideSteps={totalGuideSteps}
          fetchedAt={fetchedAt}
        />
      </div>
    </MotionConfig>
  );
}
