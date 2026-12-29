import { useState } from 'react';
import {
  Calendar,
  CalendarX,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Phone,
  User,
  Video,
} from 'lucide-react';
import { Candidate, NavSection } from '../types/candidate';
import {
  formatCTC,
  formatDisplayDate,
  formatDisplayTime,
  formatExperience,
  getAvatarTone,
  getDateTileParts,
  getInitials,
  isUrlLike,
} from '../utils/formatters';

interface InterviewsViewProps {
  candidates: Candidate[];
  currency: 'INR' | 'USD';
  onSelectCandidate: (candidate: Candidate) => void;
  onReschedule: (candidate: Candidate) => void;
  onCancelInterview: (candidate: Candidate) => void;
  onNavigate: (section: NavSection) => void;
}

export function InterviewsView({
  candidates,
  currency,
  onSelectCandidate,
  onReschedule,
  onCancelInterview,
  onNavigate,
}: InterviewsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scheduled = candidates
    .filter((c) => c.status === 'scheduled' && c.interview)
    .sort((a, b) => {
      const aKey = `${a.interview!.date}T${a.interview!.time}`;
      const bKey = `${b.interview!.date}T${b.interview!.time}`;
      return aKey.localeCompare(bKey);
    });

  const handleCopy = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  if (scheduled.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg py-16 px-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400 mb-3">
          <Calendar className="h-6 w-6" strokeWidth={1.6} />
        </div>
        <h2 className="font-display text-base font-semibold text-slate-900">
          No interviews scheduled yet
        </h2>
        <p className="mt-1.5 text-[13px] text-slate-500 max-w-sm mx-auto">
          Schedule an interview from any candidate row or profile drawer to see confirmed dates,
          meeting links, and panel details here.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('shortlisted')}
          className="mt-5 inline-flex items-center justify-center h-9 px-4 rounded-md bg-[#0F2942] text-xs font-semibold text-white hover:bg-[#163A5C] transition-colors"
        >
          Review Shortlisted Candidates
        </button>
      </div>
    );
  }

  // Group by date
  const grouped = scheduled.reduce<Record<string, Candidate[]>>((acc, candidate) => {
    const dateKey = candidate.interview!.date;
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(candidate);
    return acc;
  }, {});

  const dateKeys = Object.keys(grouped).sort();

  return (
    <div className="space-y-6">
      {dateKeys.map((dateKey) => (
        <section key={dateKey}>
          <div className="flex items-center gap-2.5 mb-3">
            <h2 className="font-display text-[14px] font-semibold text-slate-900">
              {formatDisplayDate(dateKey)}
            </h2>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {grouped[dateKey].length} interview{grouped[dateKey].length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="card-surface rounded-xl divide-y divide-slate-200 overflow-hidden">
            {grouped[dateKey].map((candidate) => {
              const interview = candidate.interview!;
              const dateTile = getDateTileParts(interview.date);
              const TypeIcon =
                interview.type === 'In-Person'
                  ? MapPin
                  : interview.type === 'Phone Screen'
                    ? Phone
                    : Video;

              return (
                <div
                  key={candidate.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4 hover:bg-[#F6F9FC] transition-colors"
                >
                  {/* Calendar tile + time column */}
                  <div className="flex items-center gap-3.5 lg:w-[175px] shrink-0">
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
                    <div>
                      <div className="font-mono text-[15px] font-semibold text-[#0B1F36] tabular-nums">
                        {formatDisplayTime(interview.time)}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 font-mono tabular-nums">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{interview.duration}</span>
                      </div>
                    </div>
                  </div>

                  {/* Candidate details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold font-display ${getAvatarTone(
                          candidate.name
                        )}`}
                        aria-hidden="true"
                      >
                        {getInitials(candidate.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onSelectCandidate(candidate)}
                          className="font-display text-[15px] font-semibold text-slate-900 hover:text-[#1D4ED8] text-left truncate block"
                        >
                          {candidate.name}
                        </button>
                        <div className="mt-0.5 text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{candidate.currentDesignation}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span>{candidate.currentCompany}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono tabular-nums">
                            {formatExperience(candidate.totalExperienceYears)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono tabular-nums">
                            {formatCTC(candidate.currentCtcLpa, currency)}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8]">
                            <TypeIcon className="h-3.5 w-3.5" />
                            <span>{interview.type}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                            <span>{interview.interviewer}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 max-w-full">
                            {isUrlLike(interview.meetingDetails) ? (
                              <a
                                href={interview.meetingDetails}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#0F2942] hover:text-[#1D4ED8] hover:underline truncate max-w-[260px] inline-flex items-center gap-1"
                              >
                                <span className="truncate">{interview.meetingDetails}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            ) : (
                              <span className="truncate max-w-[260px]">
                                {interview.meetingDetails}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopy(candidate.id, interview.meetingDetails)}
                              aria-label="Copy meeting details"
                              className="p-0.5 text-slate-400 hover:text-slate-800"
                            >
                              {copiedId === candidate.id ? (
                                <Check className="h-3.5 w-3.5 text-[#15803D]" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </span>
                        </div>

                        {interview.agenda && (
                          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                            {interview.agenda}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectCandidate(candidate)}
                      className="h-8 px-3 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => onReschedule(candidate)}
                      className="h-8 px-3 rounded-md bg-[#0F2942] text-xs font-medium text-white hover:bg-[#163A5C] transition-colors whitespace-nowrap"
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => onCancelInterview(candidate)}
                      aria-label={`Cancel interview for ${candidate.name}`}
                      title="Cancel interview"
                      className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-[#B91C1C] hover:border-red-200 hover:bg-red-50 transition-colors"
                    >
                      <CalendarX className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
