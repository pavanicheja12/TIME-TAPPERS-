import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  PauseCircle,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { Candidate, NavSection } from '../types/candidate';
import {
  formatCTC,
  formatDisplayTime,
  formatExperience,
  formatTenure,
  getAvatarTone,
  getDateTileParts,
  getInitials,
} from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface OverviewSectionProps {
  candidates: Candidate[];
  recruiterName: string;
  currency: 'INR' | 'USD';
  onNavigate: (section: NavSection) => void;
  onSelectCandidate: (candidate: Candidate) => void;
  onQuickShortlist: (candidate: Candidate) => void;
  onOpenSchedule: (candidate: Candidate) => void;
}

export function OverviewSection({
  candidates,
  recruiterName,
  currency,
  onNavigate,
  onSelectCandidate,
  onQuickShortlist,
  onOpenSchedule,
}: OverviewSectionProps) {
  const firstName = recruiterName.split(' ')[0] || 'Recruiter';
  const total = candidates.length;
  const newCount = candidates.filter((c) => c.status === 'new').length;
  const shortlisted = candidates.filter((c) => c.status === 'shortlisted').length;
  const onHold = candidates.filter((c) => c.status === 'on_hold').length;
  const rejected = candidates.filter((c) => c.status === 'rejected').length;
  const scheduled = candidates.filter((c) => c.status === 'scheduled').length;

  const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

  const stats: Array<{
    label: string;
    value: number;
    share: number;
    subtext: string;
    Icon: typeof Users;
    iconBox: string;
    barColor: string;
    target: NavSection;
  }> = [
    {
      label: 'Total Applicants',
      value: total,
      share: 100,
      subtext: `${newCount} awaiting first review`,
      Icon: Users,
      iconBox: 'bg-[#EBF2FA] text-[#0B1F36]',
      barColor: 'bg-[#0B1F36]',
      target: 'applicants',
    },
    {
      label: 'Shortlisted',
      value: shortlisted,
      share: pct(shortlisted),
      subtext: `${pct(shortlisted)}% of total pool`,
      Icon: CheckCircle2,
      iconBox: 'bg-emerald-50 text-[#15803D]',
      barColor: 'bg-[#15803D]',
      target: 'shortlisted',
    },
    {
      label: 'On Hold',
      value: onHold,
      share: pct(onHold),
      subtext: `${pct(onHold)}% saved to revisit`,
      Icon: PauseCircle,
      iconBox: 'bg-amber-50 text-[#B45309]',
      barColor: 'bg-[#D97706]',
      target: 'on_hold',
    },
    {
      label: 'Rejected',
      value: rejected,
      share: pct(rejected),
      subtext: `${pct(rejected)}% closed out`,
      Icon: XCircle,
      iconBox: 'bg-red-50 text-[#B91C1C]',
      barColor: 'bg-[#DC2626]',
      target: 'rejected',
    },
    {
      label: 'Scheduled Interviews',
      value: scheduled,
      share: pct(scheduled),
      subtext: `${pct(scheduled)}% booked with panel`,
      Icon: CalendarCheck,
      iconBox: 'bg-blue-50 text-[#1D4ED8]',
      barColor: 'bg-[#1D4ED8]',
      target: 'interviews',
    },
  ];

  // Upcoming interviews sorted chronologically
  const upcomingInterviews = candidates
    .filter((c) => c.status === 'scheduled' && c.interview)
    .sort((a, b) => {
      const aKey = `${a.interview!.date}T${a.interview!.time}`;
      const bKey = `${b.interview!.date}T${b.interview!.time}`;
      return aKey.localeCompare(bKey);
    });

  // Priority queue: new candidates first, then shortlisted
  const priorityQueue = [
    ...candidates.filter((c) => c.status === 'new'),
    ...candidates.filter((c) => c.status === 'shortlisted'),
  ].slice(0, 6);

  const segments = [
    { key: 'new', label: 'In Review', count: newCount, color: 'bg-slate-400', target: 'applicants' as NavSection },
    { key: 'shortlisted', label: 'Shortlisted', count: shortlisted, color: 'bg-[#15803D]', target: 'shortlisted' as NavSection },
    { key: 'scheduled', label: 'Scheduled', count: scheduled, color: 'bg-[#1D4ED8]', target: 'interviews' as NavSection },
    { key: 'on_hold', label: 'On Hold', count: onHold, color: 'bg-[#D97706]', target: 'on_hold' as NavSection },
    { key: 'rejected', label: 'Rejected', count: rejected, color: 'bg-[#DC2626]', target: 'rejected' as NavSection },
  ];

  // Top candidate locations computed from live dataset
  const locationMap = candidates.reduce<Record<string, number>>((acc, c) => {
    acc[c.currentLocation] = (acc[c.currentLocation] || 0) + 1;
    return acc;
  }, {});
  const topLocations = Object.entries(locationMap)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);
  const maxLocCount = topLocations[0]?.[1] || 1;

  return (
    <div className="space-y-6">
      {/* Signature Navy Welcome & Focus Banner */}
      <section className="navy-hero-surface rounded-xl px-6 py-6 sm:px-7 sm:py-6 text-white shadow-sm border border-[#122D4C]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight text-white leading-tight text-balance">
              Welcome back, {firstName}
            </h2>
            <p className="mt-1.5 text-[14px] text-slate-300 leading-relaxed">
              You have{' '}
              <span className="font-semibold text-white font-mono tabular-nums">
                {newCount}
              </span>{' '}
              new applicant{newCount === 1 ? '' : 's'} awaiting review,{' '}
              <span className="font-semibold text-white font-mono tabular-nums">
                {shortlisted}
              </span>{' '}
              shortlisted candidate{shortlisted === 1 ? '' : 's'} ready to schedule, and{' '}
              <span className="font-semibold text-white font-mono tabular-nums">
                {scheduled}
              </span>{' '}
              confirmed interview{scheduled === 1 ? '' : 's'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('applicants')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-white text-[13px] font-semibold text-[#0B1F36] hover:bg-slate-100 transition-colors whitespace-nowrap shadow-sm"
            >
              <span>Review Applicants</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('interviews')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-white/10 text-[13px] font-medium text-white border border-white/15 hover:bg-white/18 transition-colors whitespace-nowrap"
            >
              <Calendar className="h-4 w-4 text-sky-300" />
              <span>View Schedule</span>
            </button>
          </div>
        </div>
      </section>

      {/* Elevated 5-card KPI strip with progress bars */}
      <section aria-label="Recruitment pipeline summary">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5 sm:gap-4">
          {stats.map(({ label, value, share, subtext, Icon, iconBox, barColor, target }) => (
            <button
              key={label}
              type="button"
              onClick={() => onNavigate(target)}
              className="group text-left card-surface card-surface-hover rounded-xl p-4 sm:p-5 transition-all flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-slate-500 leading-snug pt-0.5">
                    {label}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBox}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </span>
                </div>

                <div className="mt-3.5 flex items-baseline gap-2">
                  <span className="font-display text-[32px] font-bold tracking-tight text-[#0B1F36] tabular-nums leading-none">
                    {value}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500 truncate">{subtext}</p>
              </div>

              {/* Clean proportional stage bar */}
              <div className="mt-4 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-300`}
                  style={{ width: `${Math.max(share, value > 0 ? 6 : 0)}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Balanced 2-column visual distribution strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Pipeline stage bar */}
        <section className="lg:col-span-7 card-surface rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
              <div>
                <h2 className="font-display text-[15.5px] font-semibold text-slate-900">
                  Pipeline Stage Breakdown
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any stage to filter your applicant workspace
                </p>
              </div>
              <span className="font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                {total} total candidates
              </span>
            </div>

            <div
              className="flex h-4 w-full overflow-hidden rounded-md bg-slate-100 gap-[3px]"
              role="img"
              aria-label={`Pipeline distribution: ${segments.map((s) => `${s.label} ${s.count}`).join(', ')}`}
            >
              {total > 0 &&
                segments
                  .filter((s) => s.count > 0)
                  .map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      title={`${s.label}: ${s.count} (${pct(s.count)}%)`}
                      onClick={() => onNavigate(s.target)}
                      style={{ width: `${(s.count / total) * 100}%` }}
                      className={`${s.color} h-full hover:opacity-85 transition-opacity cursor-pointer first:rounded-l-md last:rounded-r-md`}
                    />
                  ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-slate-100">
            {segments.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onNavigate(s.target)}
                className="text-left group rounded-lg p-1.5 -m-1.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 group-hover:text-slate-900">
                  <span className={`h-2 w-2 rounded-[2px] ${s.color} shrink-0`} aria-hidden="true" />
                  <span className="truncate">{s.label}</span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-[15px] font-semibold text-slate-900 tabular-nums">
                    {s.count}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {pct(s.count)}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Top Locations Distribution */}
        <section className="lg:col-span-5 card-surface rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-[15.5px] font-semibold text-slate-900">
                Candidate Locations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Where current applicants are based
              </p>
            </div>
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
          </div>

          <div className="space-y-3">
            {topLocations.map(([location, count]) => (
              <div key={location} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 truncate">{location}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {count} <span className="text-slate-400">({pct(count)}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B4573] transition-all duration-300"
                    style={{ width: `${(count / maxLocCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Main 2-column action workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Priority Review Queue */}
        <section className="xl:col-span-8 card-surface rounded-xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-[15.5px] font-semibold text-slate-900">
                Priority Review Queue
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                New applicants awaiting screening and shortlisted candidates ready to book
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('applicants')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F36] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <p className="text-sm font-medium text-slate-700">Queue is clear</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                All new and shortlisted candidates have been processed.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11.5px] font-semibold text-slate-500">
                    <th className="py-3 pl-6 pr-3">Candidate</th>
                    <th className="py-3 px-3">Current Role</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Exp.</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">CTC</th>
                    <th className="py-3 px-3 whitespace-nowrap">Status</th>
                    <th className="py-3 pl-3 pr-6 text-right whitespace-nowrap">Next Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {priorityQueue.map((candidate) => (
                    <tr
                      key={candidate.id}
                      onClick={() => onSelectCandidate(candidate)}
                      className="group hover:bg-[#F6F9FC] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 pl-6 pr-3 align-middle">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[11.5px] font-bold font-display ${getAvatarTone(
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
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 whitespace-nowrap">
                              <span>{candidate.currentLocation}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {formatTenure(candidate.currentTenureMonths)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 align-middle">
                        <div className="font-medium text-slate-800 whitespace-nowrap">
                          {candidate.currentDesignation}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 whitespace-nowrap">
                          {candidate.currentCompany}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 align-middle text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {formatExperience(candidate.totalExperienceYears)}
                      </td>
                      <td className="py-3.5 px-3 align-middle text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCTC(candidate.currentCtcLpa, currency)}
                      </td>
                      <td className="py-3.5 px-3 align-middle">
                        <StatusBadge status={candidate.status} />
                      </td>
                      <td
                        className="py-3.5 pl-3 pr-6 align-middle text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {candidate.status === 'new' ? (
                          <button
                            type="button"
                            onClick={() => onQuickShortlist(candidate)}
                            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F36] hover:border-[#0B1F36] hover:bg-[#F2F6FB] transition-colors whitespace-nowrap"
                          >
                            Shortlist
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenSchedule(candidate)}
                            className="inline-flex items-center justify-center rounded-md bg-[#0B1F36] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#123052] transition-colors whitespace-nowrap"
                          >
                            Schedule
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right: Upcoming Interviews with crisp calendar date tiles */}
        <section className="xl:col-span-4 card-surface rounded-xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-[15.5px] font-semibold text-slate-900">
                Upcoming Interviews
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {upcomingInterviews.length} confirmed session{upcomingInterviews.length === 1 ? '' : 's'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('interviews')}
              className="text-xs font-semibold text-[#0B1F36] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              Manage
            </button>
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <Calendar className="h-7 w-7 text-slate-300 mb-2" strokeWidth={1.5} />
              <p className="text-sm font-medium text-slate-700">No interviews scheduled</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                Select any shortlisted candidate to schedule an interview slot.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 flex-1">
              {upcomingInterviews.map((candidate) => {
                const interview = candidate.interview!;
                const dateTile = getDateTileParts(interview.date);
                return (
                  <li key={candidate.id}>
                    <button
                      type="button"
                      onClick={() => onSelectCandidate(candidate)}
                      className="w-full text-left px-5 py-4 hover:bg-[#F6F9FC] transition-colors flex items-start gap-3.5"
                    >
                      {/* Calendar Date Tile */}
                      <div
                        className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-[#F2F6FB] border border-[#DCE6F3] shrink-0 text-center"
                        aria-hidden="true"
                      >
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-[#1D4ED8] leading-none">
                          {dateTile.month}
                        </span>
                        <span className="font-mono text-[17px] font-bold text-[#0B1F36] leading-tight mt-0.5 tabular-nums">
                          {dateTile.day}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-semibold text-slate-900 truncate">
                            {candidate.name}
                          </span>
                          <span className="font-mono text-[11.5px] font-semibold text-[#1D4ED8] whitespace-nowrap tabular-nums">
                            {formatDisplayTime(interview.time)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {candidate.roleApplied}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-slate-600">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            {interview.type === 'In-Person' ? (
                              <MapPin className="h-3 w-3 text-slate-400" />
                            ) : (
                              <Video className="h-3 w-3 text-slate-400" />
                            )}
                            {interview.type}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="truncate">{interview.interviewer}</span>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
