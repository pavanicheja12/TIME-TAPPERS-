import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Menu, Plus } from 'lucide-react';
import {
  Candidate,
  CandidateStatus,
  FilterState,
  InterviewDetails,
  NavSection,
  RecruiterSettings,
} from './types/candidate';
import { DEFAULT_SETTINGS, INITIAL_CANDIDATES } from './data/mockCandidates';
import {
  exportCandidatesToCSV,
  formatDisplayDate,
  formatDisplayTime,
} from './utils/formatters';
import { Sidebar } from './components/Sidebar';
import { OverviewSection } from './components/OverviewSection';
import { ApplicantTable } from './components/ApplicantTable';
import { CandidateDrawer } from './components/CandidateDrawer';
import {
  AddApplicantModal,
  CompareCandidatesModal,
  HoldCandidateModal,
  RejectCandidateModal,
  ScheduleInterviewModal,
} from './components/ActionModals';
import { InterviewsView } from './components/InterviewsView';
import { SettingsView } from './components/SettingsView';
import { Toast, ToastMessage } from './components/Toast';

const STORAGE_CANDIDATES_KEY = 'timetappers_ats_candidates_v1';
const STORAGE_SETTINGS_KEY = 'timetappers_ats_settings_v1';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  status: 'all',
  experience: 'all',
  location: 'all',
  sortBy: 'newest',
};

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your active hiring pipeline and upcoming interviews',
  },
  applicants: {
    title: 'All Applicants',
    subtitle: 'Search, compare, filter, and evaluate every candidate in one view',
  },
  shortlisted: {
    title: 'Shortlisted',
    subtitle: 'Candidates approved to move forward to interview scheduling',
  },
  on_hold: {
    title: 'On Hold',
    subtitle: 'Deferred candidates saved for future review or headcount updates',
  },
  interviews: {
    title: 'Interviews Scheduled',
    subtitle: 'Upcoming confirmed sessions, panelists, and meeting details',
  },
  rejected: {
    title: 'Rejected',
    subtitle: 'Archived applicants with recorded rejection rationale',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage workspace defaults, scheduling templates, and display formats',
  },
};

function loadInitialCandidates(): Candidate[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_CANDIDATES_KEY);
    if (!raw) return INITIAL_CANDIDATES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  return INITIAL_CANDIDATES;
}

function loadInitialSettings(): RecruiterSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>(loadInitialCandidates);
  const [settings, setSettings] = useState<RecruiterSettings>(loadInitialSettings);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(settings.rowsPerPage);

  // Selected candidate drawer + multi-select compare
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Action modals
  const [scheduleTarget, setScheduleTarget] = useState<Candidate | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Candidate | null>(null);
  const [holdTarget, setHoldTarget] = useState<Candidate | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Toast + Undo snapshot
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const undoSnapshotRef = useRef<Candidate[] | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CANDIDATES_KEY, JSON.stringify(candidates));
    } catch {
      // Ignore storage quota errors
    }
  }, [candidates]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const showToast = useCallback(
    (message: string, options?: { detail?: string; undoSnapshot?: Candidate[] }) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      undoSnapshotRef.current = options?.undoSnapshot ?? null;
      setToast({
        id: String(Date.now()),
        message,
        detail: options?.detail,
        canUndo: Boolean(options?.undoSnapshot),
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4500);
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (undoSnapshotRef.current) {
      setCandidates(undoSnapshotRef.current);
      undoSnapshotRef.current = null;
      setToast(null);
    }
  }, []);

  // Pipeline counts
  const counts = useMemo(
    () => ({
      total: candidates.length,
      shortlisted: candidates.filter((c) => c.status === 'shortlisted').length,
      onHold: candidates.filter((c) => c.status === 'on_hold').length,
      scheduled: candidates.filter((c) => c.status === 'scheduled').length,
      rejected: candidates.filter((c) => c.status === 'rejected').length,
    }),
    [candidates]
  );

  const allLocations = useMemo(() => {
    const unique = Array.from(new Set(candidates.map((c) => c.currentLocation)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [candidates]);

  // Determine which base status subset applies for the current sidebar section
  const sectionStatusLock: CandidateStatus | null =
    activeSection === 'shortlisted'
      ? 'shortlisted'
      : activeSection === 'on_hold'
        ? 'on_hold'
        : activeSection === 'rejected'
          ? 'rejected'
          : null;

  const sectionBaseCandidates = useMemo(() => {
    if (!sectionStatusLock) return candidates;
    return candidates.filter((c) => c.status === sectionStatusLock);
  }, [candidates, sectionStatusLock]);

  const filteredCandidates = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const list = sectionBaseCandidates.filter((c) => {
      if (!sectionStatusLock && filters.status !== 'all' && c.status !== filters.status) {
        return false;
      }

      if (filters.location !== 'all' && c.currentLocation !== filters.location) {
        return false;
      }

      if (filters.experience !== 'all') {
        const exp = c.totalExperienceYears;
        if (filters.experience === '0-3' && exp >= 3) return false;
        if (filters.experience === '3-6' && (exp < 3 || exp >= 6)) return false;
        if (filters.experience === '6-9' && (exp < 6 || exp >= 9)) return false;
        if (filters.experience === '9+' && exp < 9) return false;
      }

      if (query) {
        const haystack = [
          c.name,
          c.id,
          c.roleApplied,
          c.currentCompany,
          c.currentDesignation,
          c.currentLocation,
          c.reasonForChange,
          c.skills.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...list].sort((a, b) => {
      switch (filters.sortBy) {
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'exp_desc':
          return b.totalExperienceYears - a.totalExperienceYears;
        case 'exp_asc':
          return a.totalExperienceYears - b.totalExperienceYears;
        case 'ctc_desc':
          return b.currentCtcLpa - a.currentCtcLpa;
        case 'ctc_asc':
          return a.currentCtcLpa - b.currentCtcLpa;
        case 'tenure_desc':
          return b.currentTenureMonths - a.currentTenureMonths;
        case 'tenure_asc':
          return a.currentTenureMonths - b.currentTenureMonths;
        case 'newest':
        default:
          return b.appliedDate.localeCompare(a.appliedDate) || b.id.localeCompare(a.id);
      }
    });

    return sorted;
  }, [sectionBaseCandidates, sectionStatusLock, filters]);

  // Reset pagination & compare selection on section changes
  const handleSelectSection = useCallback((section: NavSection) => {
    setActiveSection(section);
    setPage(1);
    setSelectedIds([]);
    if (section !== 'applicants') {
      setFilters((prev) => ({ ...prev, status: 'all' }));
    }
  }, []);

  const handleFiltersChange = useCallback((next: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  // Candidate Drawer helpers
  const activeCandidate = useMemo(
    () => candidates.find((c) => c.id === activeCandidateId) ?? null,
    [candidates, activeCandidateId]
  );

  const drawerList =
    activeSection === 'dashboard' || activeSection === 'interviews'
      ? candidates
      : filteredCandidates;

  const activeCandidateIndex = useMemo(
    () => drawerList.findIndex((c) => c.id === activeCandidateId),
    [drawerList, activeCandidateId]
  );

  const handleOpenCandidate = useCallback((candidate: Candidate) => {
    setActiveCandidateId(candidate.id);
  }, []);

  const handleDrawerPrev = useCallback(() => {
    if (activeCandidateIndex > 0) {
      setActiveCandidateId(drawerList[activeCandidateIndex - 1].id);
    }
  }, [activeCandidateIndex, drawerList]);

  const handleDrawerNext = useCallback(() => {
    if (activeCandidateIndex >= 0 && activeCandidateIndex < drawerList.length - 1) {
      setActiveCandidateId(drawerList[activeCandidateIndex + 1].id);
    }
  }, [activeCandidateIndex, drawerList]);

  // Keyboard shortcuts (Escape closes overlays, Left/Right moves across candidates in drawer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (e.key === 'Escape') {
        if (scheduleTarget) return setScheduleTarget(null);
        if (rejectTarget) return setRejectTarget(null);
        if (holdTarget) return setHoldTarget(null);
        if (compareOpen) return setCompareOpen(false);
        if (addOpen) return setAddOpen(false);
        if (activeCandidateId) return setActiveCandidateId(null);
        if (mobileMenuOpen) return setMobileMenuOpen(false);
      }

      if (
        !isTyping &&
        activeCandidateId &&
        !scheduleTarget &&
        !rejectTarget &&
        !holdTarget &&
        !compareOpen &&
        !addOpen
      ) {
        if (e.key === 'ArrowLeft') handleDrawerPrev();
        if (e.key === 'ArrowRight') handleDrawerNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    scheduleTarget,
    rejectTarget,
    holdTarget,
    compareOpen,
    addOpen,
    activeCandidateId,
    mobileMenuOpen,
    handleDrawerPrev,
    handleDrawerNext,
  ]);

  /* ------------------------------------------------------------------------ */
  /*  Recruitment Action Handlers (Shortlist, Hold, Reject, Schedule, Notes)  */
  /* ------------------------------------------------------------------------ */
  const handleShortlist = useCallback(
    (candidate: Candidate) => {
      if (candidate.status === 'shortlisted') {
        showToast(`${candidate.name} is already shortlisted`);
        return;
      }
      const snapshot = candidates;
      const nowIso = new Date().toISOString();

      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidate.id) return c;
          return {
            ...c,
            status: 'shortlisted',
            rejectionReason: undefined,
            holdNote: undefined,
            holdRevisitDate: undefined,
            interview: c.status === 'scheduled' ? undefined : c.interview,
            statusHistory: [
              ...c.statusHistory,
              {
                id: `h-${Date.now()}`,
                status: 'shortlisted',
                label: 'Shortlisted',
                timestamp: nowIso,
              },
            ],
          };
        })
      );

      showToast(`${candidate.name} shortlisted`, {
        detail: 'Moved to Shortlisted candidates',
        undoSnapshot: snapshot,
      });
    },
    [candidates, showToast]
  );

  const handleConfirmHold = useCallback(
    (candidateId: string, note?: string, revisitDate?: string) => {
      const target = candidates.find((c) => c.id === candidateId);
      if (!target) return;
      const snapshot = candidates;
      const nowIso = new Date().toISOString();

      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidateId) return c;
          return {
            ...c,
            status: 'on_hold',
            holdNote: note,
            holdRevisitDate: revisitDate,
            rejectionReason: undefined,
            interview: c.status === 'scheduled' ? undefined : c.interview,
            statusHistory: [
              ...c.statusHistory,
              {
                id: `h-${Date.now()}`,
                status: 'on_hold',
                label: 'Placed on hold',
                timestamp: nowIso,
                detail: revisitDate
                  ? `Revisit ${formatDisplayDate(revisitDate)}`
                  : note,
              },
            ],
          };
        })
      );

      setHoldTarget(null);
      showToast(`${target.name} placed on hold`, {
        detail: revisitDate
          ? `Revisit reminder set for ${formatDisplayDate(revisitDate)}`
          : 'You can revisit this candidate anytime in On Hold',
        undoSnapshot: snapshot,
      });
    },
    [candidates, showToast]
  );

  const handleConfirmReject = useCallback(
    (candidateId: string, reason?: string) => {
      const target = candidates.find((c) => c.id === candidateId);
      if (!target) return;
      const snapshot = candidates;
      const nowIso = new Date().toISOString();

      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidateId) return c;
          return {
            ...c,
            status: 'rejected',
            rejectionReason: reason,
            holdNote: undefined,
            holdRevisitDate: undefined,
            interview: undefined,
            statusHistory: [
              ...c.statusHistory,
              {
                id: `h-${Date.now()}`,
                status: 'rejected',
                label: 'Rejected',
                timestamp: nowIso,
                detail: reason,
              },
            ],
          };
        })
      );

      setRejectTarget(null);
      showToast(`${target.name} marked as rejected`, {
        detail: reason || 'No rejection reason specified',
        undoSnapshot: snapshot,
      });
    },
    [candidates, showToast]
  );

  const handleSaveInterview = useCallback(
    (candidateId: string, interview: InterviewDetails) => {
      const target = candidates.find((c) => c.id === candidateId);
      if (!target) return;
      const isReschedule = Boolean(target.interview);
      const snapshot = candidates;
      const nowIso = new Date().toISOString();

      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidateId) return c;
          return {
            ...c,
            status: 'scheduled',
            rejectionReason: undefined,
            holdNote: undefined,
            holdRevisitDate: undefined,
            interview,
            statusHistory: [
              ...c.statusHistory,
              {
                id: `h-${Date.now()}`,
                status: 'scheduled',
                label: isReschedule ? 'Interview rescheduled' : 'Interview scheduled',
                timestamp: nowIso,
                detail: `${interview.type} on ${formatDisplayDate(interview.date)} at ${formatDisplayTime(interview.time)}`,
              },
            ],
          };
        })
      );

      setScheduleTarget(null);
      showToast(
        isReschedule
          ? `Interview updated for ${target.name}`
          : `Interview scheduled with ${target.name}`,
        {
          detail: `${interview.type} · ${formatDisplayDate(interview.date)} at ${formatDisplayTime(interview.time)}`,
          undoSnapshot: snapshot,
        }
      );
    },
    [candidates, showToast]
  );

  const handleCancelInterview = useCallback(
    (candidate: Candidate) => {
      const snapshot = candidates;
      const nowIso = new Date().toISOString();

      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidate.id) return c;
          return {
            ...c,
            status: 'shortlisted',
            interview: undefined,
            statusHistory: [
              ...c.statusHistory,
              {
                id: `h-${Date.now()}`,
                status: 'shortlisted',
                label: 'Interview cancelled',
                timestamp: nowIso,
                detail: 'Returned to Shortlisted status',
              },
            ],
          };
        })
      );

      showToast(`Interview cancelled for ${candidate.name}`, {
        detail: 'Candidate returned to Shortlisted',
        undoSnapshot: snapshot,
      });
    },
    [candidates, showToast]
  );

  const handleAddNote = useCallback(
    (candidateId: string, text: string) => {
      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidateId) return c;
          return {
            ...c,
            notes: [
              {
                id: `n-${Date.now()}`,
                author: settings.recruiterName,
                timestamp: new Date().toISOString(),
                text,
              },
              ...c.notes,
            ],
          };
        })
      );
      showToast('Recruiter note saved');
    },
    [settings.recruiterName, showToast]
  );

  const handleDeleteNote = useCallback((candidateId: string, noteId: string) => {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== candidateId) return c;
        return {
          ...c,
          notes: c.notes.filter((n) => n.id !== noteId),
        };
      })
    );
  }, []);

  const handleAddApplicant = useCallback(
    (candidate: Candidate) => {
      setCandidates((prev) => [candidate, ...prev]);
      showToast(`${candidate.name} added to pipeline`, {
        detail: `${candidate.currentDesignation} at ${candidate.currentCompany}`,
      });
    },
    [showToast]
  );

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }, []);

  const compareCandidates = useMemo(
    () => candidates.filter((c) => selectedIds.includes(c.id)),
    [candidates, selectedIds]
  );

  const handleSaveSettings = useCallback(
    (next: RecruiterSettings) => {
      setSettings(next);
      setRowsPerPage(next.rowsPerPage);
      showToast('Workspace preferences updated');
    },
    [showToast]
  );

  const handleResetDemoData = useCallback(() => {
    setCandidates(INITIAL_CANDIDATES);
    setSelectedIds([]);
    setActiveCandidateId(null);
    setFilters(DEFAULT_FILTERS);
    setPage(1);
    showToast('Sample data restored', {
      detail: 'All 16 candidates reset to initial state',
    });
  }, [showToast]);

  const handleExport = useCallback(() => {
    const targetList =
      activeSection === 'dashboard' || activeSection === 'settings'
        ? candidates
        : activeSection === 'interviews'
          ? candidates.filter((c) => c.status === 'scheduled')
          : filteredCandidates;
    exportCandidatesToCSV(targetList, settings.currencyDisplay);
    showToast(`Exported ${targetList.length} candidate record${targetList.length === 1 ? '' : 's'} to CSV`);
  }, [activeSection, candidates, filteredCandidates, settings.currencyDisplay, showToast]);

  const pageMeta = SECTION_META[activeSection];
  const isTableView =
    activeSection === 'applicants' ||
    activeSection === 'shortlisted' ||
    activeSection === 'on_hold' ||
    activeSection === 'rejected';

  const emptyCopy: Record<string, { heading: string; description: string }> = {
    shortlisted: {
      heading: 'No shortlisted candidates yet',
      description: 'Mark strong applicants as Shortlisted from the All Applicants table or profile drawer.',
    },
    on_hold: {
      heading: 'No candidates currently on hold',
      description: 'Use Hold on any candidate profile to defer review with an optional revisit date.',
    },
    rejected: {
      heading: 'No rejected candidates',
      description: 'Rejected applicants and their recorded rationale will appear here.',
    },
  };

  return (
    <div className="min-h-screen flex bg-[#F3F6FA] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        counts={counts}
        settings={settings}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top contextual bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm">
                <span className="hidden sm:inline text-slate-400 font-medium whitespace-nowrap">
                  TimeTappers
                </span>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                  /
                </span>
                <h1 className="font-display text-[17px] font-bold tracking-tight text-slate-900 truncate whitespace-nowrap">
                  {pageMeta.title}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeSection !== 'settings' && (
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1F36] text-xs font-semibold text-white hover:bg-[#123052] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Applicant</span>
            </button>
          </div>
        </header>

        {/* Main workspace content */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-[1440px] mx-auto space-y-5">
            {activeSection !== 'dashboard' && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <p className="text-[13.5px] text-slate-500">{pageMeta.subtitle}</p>
              </div>
            )}

            {activeSection === 'dashboard' && (
              <OverviewSection
                candidates={candidates}
                recruiterName={settings.recruiterName}
                currency={settings.currencyDisplay}
                onNavigate={handleSelectSection}
                onSelectCandidate={handleOpenCandidate}
                onQuickShortlist={handleShortlist}
                onOpenSchedule={setScheduleTarget}
              />
            )}

            {isTableView && (
              <ApplicantTable
                candidates={filteredCandidates}
                totalUnfilteredCount={sectionBaseCandidates.length}
                allLocations={allLocations}
                filters={filters}
                onFiltersChange={handleFiltersChange}
                onResetFilters={handleResetFilters}
                showStatusFilter={activeSection === 'applicants'}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={setPage}
                onRowsPerPageChange={(n) => {
                  setRowsPerPage(n);
                  setPage(1);
                }}
                currency={settings.currencyDisplay}
                selectedIds={selectedIds}
                onToggleSelect={handleToggleSelect}
                onClearSelection={() => setSelectedIds([])}
                onOpenCompare={() => setCompareOpen(true)}
                onSelectCandidate={handleOpenCandidate}
                onShortlist={handleShortlist}
                onOpenHold={setHoldTarget}
                onOpenReject={setRejectTarget}
                onOpenSchedule={setScheduleTarget}
                emptyHeading={emptyCopy[activeSection]?.heading}
                emptyDescription={emptyCopy[activeSection]?.description}
              />
            )}

            {activeSection === 'interviews' && (
              <InterviewsView
                candidates={candidates}
                currency={settings.currencyDisplay}
                onSelectCandidate={handleOpenCandidate}
                onReschedule={setScheduleTarget}
                onCancelInterview={handleCancelInterview}
                onNavigate={handleSelectSection}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                settings={settings}
                onSave={handleSaveSettings}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </div>
        </main>
      </div>

      {/* Candidate Profile Slide-over Drawer */}
      <CandidateDrawer
        candidate={activeCandidate}
        currency={settings.currencyDisplay}
        currentIndex={activeCandidateIndex}
        totalCount={drawerList.length}
        onClose={() => setActiveCandidateId(null)}
        onPrev={handleDrawerPrev}
        onNext={handleDrawerNext}
        onShortlist={handleShortlist}
        onOpenHold={setHoldTarget}
        onOpenReject={setRejectTarget}
        onOpenSchedule={setScheduleTarget}
        onCancelInterview={handleCancelInterview}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
      />

      {/* Functional Recruitment Action Modals */}
      <ScheduleInterviewModal
        candidate={scheduleTarget}
        settings={settings}
        onClose={() => setScheduleTarget(null)}
        onSave={handleSaveInterview}
      />

      <RejectCandidateModal
        candidate={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />

      <HoldCandidateModal
        candidate={holdTarget}
        onClose={() => setHoldTarget(null)}
        onConfirm={handleConfirmHold}
      />

      {compareOpen && (
        <CompareCandidatesModal
          candidates={compareCandidates}
          currency={settings.currencyDisplay}
          onClose={() => setCompareOpen(false)}
          onShortlist={handleShortlist}
          onOpenSchedule={setScheduleTarget}
          onSelectCandidate={handleOpenCandidate}
        />
      )}

      <AddApplicantModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAddApplicant}
      />

      <Toast
        toast={toast}
        onUndo={handleUndo}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}
