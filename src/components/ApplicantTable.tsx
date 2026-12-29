import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Pause,
  RotateCcw,
  Search,
  UserX,
  X,
} from 'lucide-react';
import {
  Candidate,
  CandidateStatus,
  ExperienceFilter,
  FilterState,
  SortOption,
} from '../types/candidate';
import {
  formatCTC,
  formatDisplayDate,
  formatDisplayTime,
  formatExperience,
  formatTenure,
  getAvatarTone,
  getInitials,
  STATUS_LABELS,
} from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface ApplicantTableProps {
  candidates: Candidate[];
  totalUnfilteredCount: number;
  allLocations: string[];
  filters: FilterState;
  onFiltersChange: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  showStatusFilter: boolean;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  currency: 'INR' | 'USD';
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onClearSelection: () => void;
  onOpenCompare: () => void;
  onSelectCandidate: (candidate: Candidate) => void;
  onShortlist: (candidate: Candidate) => void;
  onOpenHold: (candidate: Candidate) => void;
  onOpenReject: (candidate: Candidate) => void;
  onOpenSchedule: (candidate: Candidate) => void;
  emptyHeading?: string;
  emptyDescription?: string;
}

export function ApplicantTable({
  candidates,
  totalUnfilteredCount,
  allLocations,
  filters,
  onFiltersChange,
  onResetFilters,
  showStatusFilter,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  currency,
  selectedIds,
  onToggleSelect,
  onClearSelection,
  onOpenCompare,
  onSelectCandidate,
  onShortlist,
  onOpenHold,
  onOpenReject,
  onOpenSchedule,
  emptyHeading = 'No matching applicants found',
  emptyDescription = 'Try adjusting your search query or clearing active filters to see more candidates.',
}: ApplicantTableProps) {
  const totalPages = Math.max(1, Math.ceil(candidates.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const pageCandidates = candidates.slice(startIndex, startIndex + rowsPerPage);

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    (showStatusFilter && filters.status !== 'all') ||
    filters.experience !== 'all' ||
    filters.location !== 'all';

  const handleSortHeader = (field: 'name' | 'exp' | 'ctc' | 'tenure') => {
    const ascMap: Record<typeof field, SortOption> = {
      name: 'name_asc',
      exp: 'exp_asc',
      ctc: 'ctc_asc',
      tenure: 'tenure_asc',
    };
    const descMap: Record<typeof field, SortOption> = {
      name: 'name_asc',
      exp: 'exp_desc',
      ctc: 'ctc_desc',
      tenure: 'tenure_desc',
    };
    if (field === 'name') {
      onFiltersChange({ sortBy: 'name_asc' });
      return;
    }
    if (filters.sortBy === descMap[field]) {
      onFiltersChange({ sortBy: ascMap[field] });
    } else {
      onFiltersChange({ sortBy: descMap[field] });
    }
  };

  const renderSortIcon = (field: 'name' | 'exp' | 'ctc' | 'tenure') => {
    const isDesc =
      (field === 'exp' && filters.sortBy === 'exp_desc') ||
      (field === 'ctc' && filters.sortBy === 'ctc_desc') ||
      (field === 'tenure' && filters.sortBy === 'tenure_desc');
    const isAsc =
      (field === 'name' && filters.sortBy === 'name_asc') ||
      (field === 'exp' && filters.sortBy === 'exp_asc') ||
      (field === 'ctc' && filters.sortBy === 'ctc_asc') ||
      (field === 'tenure' && filters.sortBy === 'tenure_asc');

    if (isDesc) return <ArrowDown className="h-3 w-3 text-[#0F2942]" />;
    if (isAsc) return <ArrowUp className="h-3 w-3 text-[#0F2942]" />;
    return <ArrowUpDown className="h-3 w-3 text-slate-300" />;
  };

  return (
    <div className="card-surface rounded-xl overflow-hidden">
      {/* Filter & Search Toolbar */}
      <div className="p-4 sm:px-5 border-b border-slate-200 bg-white space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => onFiltersChange({ search: e.target.value })}
              placeholder="Search name, company, designation, location, or reason..."
              aria-label="Search candidates"
              className="w-full h-9 pl-9 pr-8 rounded-md border border-slate-200 bg-slate-50/50 text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F2942] focus:outline-none focus:ring-1 focus:ring-[#0F2942]/20 transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFiltersChange({ search: '' })}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filter controls */}
          <div className="flex flex-wrap items-center gap-2">
            {showStatusFilter && (
              <select
                value={filters.status}
                onChange={(e) =>
                  onFiltersChange({
                    status: e.target.value as CandidateStatus | 'all',
                  })
                }
                aria-label="Filter by status"
                className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 hover:border-slate-300 focus:border-[#0F2942] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="new">{STATUS_LABELS.new}</option>
                <option value="shortlisted">{STATUS_LABELS.shortlisted}</option>
                <option value="scheduled">{STATUS_LABELS.scheduled}</option>
                <option value="on_hold">{STATUS_LABELS.on_hold}</option>
                <option value="rejected">{STATUS_LABELS.rejected}</option>
              </select>
            )}

            <select
              value={filters.experience}
              onChange={(e) =>
                onFiltersChange({
                  experience: e.target.value as ExperienceFilter,
                })
              }
              aria-label="Filter by experience"
              className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 hover:border-slate-300 focus:border-[#0F2942] focus:outline-none"
            >
              <option value="all">All Experience</option>
              <option value="0-3">0 – 3 yrs</option>
              <option value="3-6">3 – 6 yrs</option>
              <option value="6-9">6 – 9 yrs</option>
              <option value="9+">9+ yrs</option>
            </select>

            <select
              value={filters.location}
              onChange={(e) => onFiltersChange({ location: e.target.value })}
              aria-label="Filter by location"
              className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 hover:border-slate-300 focus:border-[#0F2942] focus:outline-none"
            >
              <option value="all">All Locations</option>
              {allLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <select
              value={filters.sortBy}
              onChange={(e) =>
                onFiltersChange({ sortBy: e.target.value as SortOption })
              }
              aria-label="Sort candidates"
              className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 hover:border-slate-300 focus:border-[#0F2942] focus:outline-none"
            >
              <option value="newest">Sort: Newest Applied</option>
              <option value="name_asc">Sort: Name (A–Z)</option>
              <option value="exp_desc">Sort: Experience (High–Low)</option>
              <option value="exp_asc">Sort: Experience (Low–High)</option>
              <option value="ctc_desc">Sort: CTC (High–Low)</option>
              <option value="ctc_asc">Sort: CTC (Low–High)</option>
              <option value="tenure_desc">Sort: Tenure (Longest)</option>
              <option value="tenure_asc">Sort: Tenure (Shortest)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Comparison & results meta strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              {candidates.length}
            </span>
            <span>
              of <span className="font-mono tabular-nums">{totalUnfilteredCount}</span> applicant
              {totalUnfilteredCount === 1 ? '' : 's'}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="hidden sm:inline">
              Select 2–3 rows to compare side-by-side
            </span>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-[#0F2942] font-mono tabular-nums">
                {selectedIds.length} selected
              </span>
              {selectedIds.length >= 2 && (
                <button
                  type="button"
                  onClick={onOpenCompare}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#163A5C] transition-colors whitespace-nowrap"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span>Compare Candidates</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClearSelection}
                className="text-xs text-slate-500 hover:text-slate-900 underline underline-offset-2"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Empty State */}
      {candidates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-400 mb-3">
            <Search className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h3 className="font-display text-[15px] font-semibold text-slate-900">
            {emptyHeading}
          </h3>
          <p className="mt-1 text-[13px] text-slate-500 max-w-sm">
            {emptyDescription}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#0F2942] hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Data Table (all 8 required variables) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1120px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11.5px] font-semibold text-slate-500">
                  <th className="w-10 py-3 pl-4 pr-2">
                    <span className="sr-only">Select</span>
                  </th>
                  <th className="py-3 px-2.5">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('name')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>Candidate</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-3 px-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('exp')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 whitespace-nowrap ml-auto"
                    >
                      <span>Experience</span>
                      {renderSortIcon('exp')}
                    </button>
                  </th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Company</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Designation</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Location</th>
                  <th className="py-3 px-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('ctc')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 whitespace-nowrap ml-auto"
                    >
                      <span>Current CTC</span>
                      {renderSortIcon('ctc')}
                    </button>
                  </th>
                  <th className="py-3 px-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('tenure')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 whitespace-nowrap ml-auto"
                    >
                      <span>Tenure</span>
                      {renderSortIcon('tenure')}
                    </button>
                  </th>
                  <th className="py-3 px-2.5 min-w-[200px] max-w-[260px]">
                    Reason for Change
                  </th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Status</th>
                  <th className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {pageCandidates.map((candidate) => {
                  const isSelected = selectedIds.includes(candidate.id);
                  const selectionDisabled = !isSelected && selectedIds.length >= 3;

                  return (
                    <tr
                      key={candidate.id}
                      onClick={() => onSelectCandidate(candidate)}
                      className={`group transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F2F6FA]' : 'hover:bg-slate-50/90'
                      }`}
                    >
                      <td
                        className="py-3.5 pl-4 pr-2 align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={selectionDisabled}
                          onChange={() => onToggleSelect(candidate.id)}
                          aria-label={`Select ${candidate.name} for comparison`}
                          className="h-4 w-4 mt-0.5 rounded border-slate-300 text-[#0F2942] accent-[#0F2942] disabled:opacity-40 cursor-pointer"
                        />
                      </td>

                      {/* 1. Candidate Name */}
                      <td className="py-3.5 px-2.5 align-top">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[11px] font-bold font-display ${getAvatarTone(
                              candidate.name
                            )}`}
                            aria-hidden="true"
                          >
                            {getInitials(candidate.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 group-hover:text-[#0B1F36] whitespace-nowrap">
                              {candidate.name}
                            </div>
                            <div className="text-[11.5px] text-slate-500 mt-0.5 whitespace-nowrap">
                              {candidate.roleApplied}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Total Experience */}
                      <td className="py-3.5 px-2.5 align-top text-right font-mono text-[12.5px] text-slate-700 tabular-nums whitespace-nowrap">
                        {formatExperience(candidate.totalExperienceYears)}
                      </td>

                      {/* 3. Current Company */}
                      <td className="py-3.5 px-2.5 align-top text-slate-800 whitespace-nowrap font-medium">
                        {candidate.currentCompany}
                      </td>

                      {/* 4. Current Designation */}
                      <td className="py-3.5 px-2.5 align-top text-slate-600 max-w-[175px]">
                        <div className="truncate" title={candidate.currentDesignation}>
                          {candidate.currentDesignation}
                        </div>
                      </td>

                      {/* 5. Current Location */}
                      <td className="py-3.5 px-2.5 align-top text-slate-600 whitespace-nowrap">
                        {candidate.currentLocation}
                      </td>

                      {/* 6. Current CTC */}
                      <td className="py-3.5 px-2.5 align-top text-right font-mono text-[12.5px] font-medium text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCTC(candidate.currentCtcLpa, currency)}
                      </td>

                      {/* 7. Current Company Tenure */}
                      <td className="py-3.5 px-2.5 align-top text-right font-mono text-[12.5px] text-slate-600 tabular-nums whitespace-nowrap">
                        {formatTenure(candidate.currentTenureMonths)}
                      </td>

                      {/* 8. Reason for Change */}
                      <td className="py-3.5 px-2.5 align-top max-w-[240px]">
                        <p
                          className="text-xs text-slate-600 leading-relaxed line-clamp-2"
                          title={candidate.reasonForChange}
                        >
                          {candidate.reasonForChange}
                        </p>
                      </td>

                      {/* Status + contextual detail */}
                      <td className="py-3.5 px-2.5 align-top whitespace-nowrap">
                        <StatusBadge status={candidate.status} />
                        {candidate.status === 'scheduled' && candidate.interview && (
                          <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
                            {formatDisplayDate(candidate.interview.date)} ·{' '}
                            {formatDisplayTime(candidate.interview.time)}
                          </div>
                        )}
                        {candidate.status === 'rejected' && candidate.rejectionReason && (
                          <div
                            className="mt-1 text-[11px] text-slate-500 max-w-[155px] truncate"
                            title={candidate.rejectionReason}
                          >
                            {candidate.rejectionReason}
                          </div>
                        )}
                        {candidate.status === 'on_hold' && candidate.holdRevisitDate && (
                          <div className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
                            Revisit {formatDisplayDate(candidate.holdRevisitDate)}
                          </div>
                        )}
                      </td>

                      {/* Quick actions */}
                      <td
                        className="py-3.5 pl-2.5 pr-4 align-top text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => onShortlist(candidate)}
                            title={
                              candidate.status === 'shortlisted'
                                ? 'Shortlisted'
                                : 'Shortlist candidate'
                            }
                            aria-label={`Shortlist ${candidate.name}`}
                            className={`p-1.5 rounded-md transition-colors ${
                              candidate.status === 'shortlisted'
                                ? 'text-[#15803D] bg-[#F0FDF4]'
                                : 'text-slate-400 hover:text-[#15803D] hover:bg-[#F0FDF4]'
                            }`}
                          >
                            <Check className="h-4 w-4" strokeWidth={2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenHold(candidate)}
                            title="Put on hold"
                            aria-label={`Hold ${candidate.name}`}
                            className={`p-1.5 rounded-md transition-colors ${
                              candidate.status === 'on_hold'
                                ? 'text-[#B45309] bg-[#FFFBEB]'
                                : 'text-slate-400 hover:text-[#B45309] hover:bg-[#FFFBEB]'
                            }`}
                          >
                            <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenSchedule(candidate)}
                            title={
                              candidate.interview
                                ? 'Reschedule interview'
                                : 'Schedule interview'
                            }
                            aria-label={`Schedule interview for ${candidate.name}`}
                            className={`p-1.5 rounded-md transition-colors ${
                              candidate.status === 'scheduled'
                                ? 'text-[#1D4ED8] bg-[#EFF6FF]'
                                : 'text-slate-400 hover:text-[#1D4ED8] hover:bg-[#EFF6FF]'
                            }`}
                          >
                            <CalendarPlus className="h-4 w-4" strokeWidth={1.9} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenReject(candidate)}
                            title="Reject candidate"
                            aria-label={`Reject ${candidate.name}`}
                            className={`p-1.5 rounded-md transition-colors ${
                              candidate.status === 'rejected'
                                ? 'text-[#B91C1C] bg-[#FEF2F2]'
                                : 'text-slate-400 hover:text-[#B91C1C] hover:bg-[#FEF2F2]'
                            }`}
                          >
                            <UserX className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (preserves all 8 fields cleanly) */}
          <div className="md:hidden divide-y divide-slate-200">
            {pageCandidates.map((candidate) => (
              <div
                key={candidate.id}
                onClick={() => onSelectCandidate(candidate)}
                className="p-4 hover:bg-slate-50 active:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[11.5px] font-bold font-display ${getAvatarTone(
                        candidate.name
                      )}`}
                      aria-hidden="true"
                    >
                      {getInitials(candidate.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[14.5px] font-semibold text-slate-900 truncate">
                        {candidate.name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">
                        {candidate.currentDesignation} · {candidate.currentCompany}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={candidate.status} />
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="text-slate-400">Experience</dt>
                    <dd className="font-mono font-medium text-slate-800 tabular-nums mt-0.5">
                      {formatExperience(candidate.totalExperienceYears)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Current CTC</dt>
                    <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                      {formatCTC(candidate.currentCtcLpa, currency)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Location</dt>
                    <dd className="text-slate-700 mt-0.5">{candidate.currentLocation}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Tenure</dt>
                    <dd className="font-mono text-slate-700 tabular-nums mt-0.5">
                      {formatTenure(candidate.currentTenureMonths)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 pt-2.5 border-t border-slate-100">
                  <div className="text-[11px] text-slate-400">Reason for change</div>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                    {candidate.reasonForChange}
                  </p>
                </div>

                <div
                  className="mt-3 flex flex-wrap items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onShortlist(candidate)}
                    className="flex-1 min-w-[78px] min-h-[38px] rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#15803D] hover:bg-[#F0FDF4]"
                  >
                    Shortlist
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenHold(candidate)}
                    className="flex-1 min-w-[66px] min-h-[38px] rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#B45309] hover:bg-[#FFFBEB]"
                  >
                    Hold
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSchedule(candidate)}
                    className="flex-1 min-w-[82px] min-h-[38px] rounded-md bg-[#0F2942] px-2.5 text-xs font-medium text-white"
                  >
                    Schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenReject(candidate)}
                    className="min-h-[38px] rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-600">
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums">
                Showing {startIndex + 1}–
                {Math.min(startIndex + rowsPerPage, candidates.length)} of{' '}
                {candidates.length}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <label className="inline-flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
                  className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-xs text-slate-700 focus:border-[#0F2942] focus:outline-none"
                >
                  <option value={8}>8</option>
                  <option value={12}>12</option>
                  <option value={20}>20</option>
                </select>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => onPageChange(safePage - 1)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-1 px-1">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => onPageChange(pageNum)}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                      className={`h-8 min-w-[32px] px-2 rounded-md font-mono text-xs font-medium tabular-nums transition-colors ${
                        pageNum === safePage
                          ? 'bg-[#0F2942] text-white'
                          : 'text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => onPageChange(safePage + 1)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
