import { FormEvent, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquarePlus,
  PauseCircle,
  Phone,
  Trash2,
  User,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { Candidate } from '../types/candidate';
import {
  formatCTC,
  formatDisplayDate,
  formatDisplayTime,
  formatExperience,
  formatTenureLong,
  formatTimestamp,
  getInitials,
  isUrlLike,
} from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface CandidateDrawerProps {
  candidate: Candidate | null;
  currency: 'INR' | 'USD';
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onShortlist: (candidate: Candidate) => void;
  onOpenHold: (candidate: Candidate) => void;
  onOpenReject: (candidate: Candidate) => void;
  onOpenSchedule: (candidate: Candidate) => void;
  onCancelInterview: (candidate: Candidate) => void;
  onAddNote: (candidateId: string, text: string) => void;
  onDeleteNote: (candidateId: string, noteId: string) => void;
}

export function CandidateDrawer({
  candidate,
  currency,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onShortlist,
  onOpenHold,
  onOpenReject,
  onOpenSchedule,
  onCancelInterview,
  onAddNote,
  onDeleteNote,
}: CandidateDrawerProps) {
  const [noteText, setNoteText] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!candidate) return null;

  const handleCopy = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(label);
    window.setTimeout(() => setCopiedField(null), 1600);
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    onAddNote(candidate.id, trimmed);
    setNoteText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/35 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-full max-w-[660px] flex-col bg-white shadow-2xl border-l border-slate-200 animate-drawer-in">
        {/* Top utility bar with Prev/Next & Close */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3 shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-medium text-slate-700">{candidate.id}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {currentIndex >= 0 ? `${currentIndex + 1} of ${totalCount}` : 'Profile'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex <= 0}
              aria-label="Previous candidate"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={currentIndex < 0 || currentIndex >= totalCount - 1}
              aria-label="Next candidate"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="mx-1 h-4 w-px bg-slate-200" aria-hidden="true" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close candidate profile"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Profile identity dossier header */}
        <div className="navy-hero-surface px-5 sm:px-6 pt-5 pb-5 shrink-0 text-white border-b border-[#122D4C]">
          <div className="flex items-start gap-4">
            <div
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-white/14 text-[15px] font-bold text-white font-display ring-1 ring-white/20"
              aria-hidden="true"
            >
              {getInitials(candidate.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="candidate-drawer-title"
                  className="font-display text-[21px] font-bold tracking-tight text-white truncate"
                >
                  {candidate.name}
                </h2>
                <StatusBadge status={candidate.status} size="md" onDark />
              </div>
              <p className="text-[13.5px] text-slate-200 mt-0.5">
                <span className="font-medium text-white">
                  {candidate.currentDesignation}
                </span>{' '}
                at{' '}
                <span className="font-medium text-white">
                  {candidate.currentCompany}
                </span>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                <span>{candidate.currentLocation}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono tabular-nums">
                  {formatExperience(candidate.totalExperienceYears)} exp
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>Applied for {candidate.roleApplied}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Required Recruitment Actions — elevated white strip */}
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 sm:px-6 py-3 shrink-0">
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            role="group"
            aria-label="Recruitment actions"
          >
            <button
              type="button"
              onClick={() => onShortlist(candidate)}
              className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                candidate.status === 'shortlisted'
                  ? 'bg-[#15803D] border-[#15803D] text-white'
                  : 'bg-white border-slate-200 text-[#15803D] hover:bg-[#F0FDF4] hover:border-[#15803D]/40'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {candidate.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenHold(candidate)}
              className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                candidate.status === 'on_hold'
                  ? 'bg-[#B45309] border-[#B45309] text-white'
                  : 'bg-white border-slate-200 text-[#B45309] hover:bg-[#FFFBEB] hover:border-[#B45309]/40'
              }`}
            >
              <PauseCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{candidate.status === 'on_hold' ? 'On Hold' : 'Hold'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSchedule(candidate)}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold bg-[#0B1F36] border border-[#0B1F36] text-white hover:bg-[#123052] transition-colors whitespace-nowrap shadow-sm"
            >
              <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
              <span>{candidate.interview ? 'Reschedule' : 'Schedule'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenReject(candidate)}
              className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                candidate.status === 'rejected'
                  ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                  : 'bg-white border-slate-200 text-[#B91C1C] hover:bg-[#FEF2F2] hover:border-[#B91C1C]/40'
              }`}
            >
              <XCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{candidate.status === 'rejected' ? 'Rejected' : 'Reject'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-7">
          {/* Active Scheduled Interview panel */}
          {candidate.interview && candidate.status === 'scheduled' && (
            <section className="rounded-lg border border-[#1D4ED8]/25 bg-[#F2F6FA] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-[13px] font-semibold text-[#0F2942] flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#1D4ED8]" />
                    <span>Scheduled Interview · {candidate.interview.type}</span>
                  </h3>
                  <p className="mt-1 font-mono text-xs text-slate-700 tabular-nums">
                    {formatDisplayDate(candidate.interview.date)} at{' '}
                    {formatDisplayTime(candidate.interview.time)} ({candidate.interview.duration})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSchedule(candidate)}
                    className="text-xs font-medium text-[#0F2942] hover:text-[#1D4ED8] underline underline-offset-2"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onCancelInterview(candidate)}
                    className="text-xs font-medium text-[#B91C1C] hover:underline underline-offset-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              <dl className="mt-3 pt-3 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-slate-500 flex items-center gap-1">
                    <User className="h-3 w-3" /> Interviewer
                  </dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {candidate.interview.interviewer}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 flex items-center gap-1">
                    {candidate.interview.type === 'In-Person' ? (
                      <MapPin className="h-3 w-3" />
                    ) : (
                      <Video className="h-3 w-3" />
                    )}
                    Meeting details
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 min-w-0">
                    {isUrlLike(candidate.interview.meetingDetails) ? (
                      <a
                        href={candidate.interview.meetingDetails}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#1D4ED8] hover:underline truncate inline-flex items-center gap-1"
                      >
                        <span className="truncate">{candidate.interview.meetingDetails}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="font-medium text-slate-900 truncate">
                        {candidate.interview.meetingDetails}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(candidate.interview!.meetingDetails, 'meeting')
                      }
                      aria-label="Copy meeting details"
                      className="p-1 text-slate-400 hover:text-slate-800 shrink-0"
                    >
                      {copiedField === 'meeting' ? (
                        <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </dd>
                </div>
              </dl>

              {candidate.interview.agenda && (
                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-700">Agenda:</span>{' '}
                  {candidate.interview.agenda}
                </p>
              )}
            </section>
          )}

          {/* Contextual Hold Note */}
          {candidate.status === 'on_hold' && (candidate.holdNote || candidate.holdRevisitDate) && (
            <section className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-[#92400E]">
                    Candidate on hold
                    {candidate.holdRevisitDate
                      ? ` · Revisit ${formatDisplayDate(candidate.holdRevisitDate)}`
                      : ''}
                  </h3>
                  {candidate.holdNote && (
                    <p className="mt-1 text-xs text-amber-900/90 leading-relaxed">
                      {candidate.holdNote}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onShortlist(candidate)}
                  className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
                >
                  Move to Shortlisted
                </button>
              </div>
            </section>
          )}

          {/* Contextual Rejection Reason */}
          {candidate.status === 'rejected' && (
            <section className="rounded-lg border border-red-200 bg-red-50/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-[#991B1B]">
                    Rejection recorded
                  </h3>
                  <p className="mt-1 text-xs text-red-900/90 leading-relaxed">
                    {candidate.rejectionReason || 'No rejection reason specified.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onShortlist(candidate)}
                  className="text-xs font-medium text-[#0F2942] hover:underline whitespace-nowrap"
                >
                  Reconsider
                </button>
              </div>
            </section>
          )}

          {/* Career Transition Reason */}
          <section>
            <h3 className="font-display text-[13.5px] font-semibold text-slate-900 mb-2">
              Reason for Change
            </h3>
            <p className="text-[13.5px] text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3">
              {candidate.reasonForChange}
            </p>
          </section>

          {/* Compensation & Availability grid */}
          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-display text-[13.5px] font-semibold text-slate-900 mb-3">
              Compensation & Tenure
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <dt className="text-xs text-slate-500">Current CTC</dt>
                <dd className="mt-1 font-mono text-[15px] font-semibold text-slate-900 tabular-nums">
                  {formatCTC(candidate.currentCtcLpa, currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Expected CTC</dt>
                <dd className="mt-1 font-mono text-[15px] font-semibold text-slate-900 tabular-nums">
                  {formatCTC(candidate.expectedCtcLpa, currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Current Tenure</dt>
                <dd className="mt-1 font-mono text-[13.5px] font-medium text-slate-800 tabular-nums">
                  {formatTenureLong(candidate.currentTenureMonths)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Notice Period</dt>
                <dd className="mt-1 text-[13px] font-medium text-slate-800">
                  {candidate.noticePeriod}
                </dd>
              </div>
            </dl>
          </section>

          {/* Personal & Contact Information */}
          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-display text-[13.5px] font-semibold text-slate-900 mb-3">
              Personal & Application Details
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
              <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100">
                <dt className="text-slate-500 flex items-center gap-1.5 shrink-0">
                  <Mail className="h-3.5 w-3.5 text-slate-400" /> Email
                </dt>
                <dd className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate text-slate-800 font-medium">
                    {candidate.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(candidate.email, 'email')}
                    aria-label="Copy email address"
                    className="p-0.5 text-slate-400 hover:text-slate-800 shrink-0"
                  >
                    {copiedField === 'email' ? (
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100">
                <dt className="text-slate-500 flex items-center gap-1.5 shrink-0">
                  <Phone className="h-3.5 w-3.5 text-slate-400" /> Phone
                </dt>
                <dd className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-xs text-slate-800 tabular-nums">
                    {candidate.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(candidate.phone, 'phone')}
                    aria-label="Copy phone number"
                    className="p-0.5 text-slate-400 hover:text-slate-800 shrink-0"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" /> Location
                </dt>
                <dd className="text-slate-800 font-medium">{candidate.currentLocation}</dd>
              </div>

              <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" /> Applied
                </dt>
                <dd className="font-mono text-xs text-slate-800 tabular-nums">
                  {formatDisplayDate(candidate.appliedDate)} · {candidate.source}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-[13px] text-slate-600 leading-relaxed">
              {candidate.summary}
            </p>
          </section>

          {/* Professional Experience Timeline */}
          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-display text-[13.5px] font-semibold text-slate-900 mb-3">
              Professional Experience
            </h3>
            <div className="space-y-4">
              {candidate.experienceHistory.map((item, idx) => (
                <div
                  key={`${item.company}-${idx}`}
                  className={idx > 0 ? 'pt-4 border-t border-slate-100' : ''}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-[13.5px] font-semibold text-slate-900">
                      {item.designation}{' '}
                      <span className="font-normal text-slate-500">at</span>{' '}
                      <span className="text-[#0F2942]">{item.company}</span>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {item.period} · {item.duration}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-slate-600 leading-relaxed">
                    {item.highlights}
                  </p>
                </div>
              ))}
            </div>

            {/* Education & Skills unboxed */}
            <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-medium text-slate-500 mb-1">Education</div>
                <div className="text-slate-900 font-medium">{candidate.education.degree}</div>
                <div className="text-slate-600 mt-0.5">
                  {candidate.education.institution} ·{' '}
                  <span className="font-mono tabular-nums">{candidate.education.year}</span>
                </div>
              </div>
              <div>
                <div className="font-medium text-slate-500 mb-1">Key Skills</div>
                <div className="text-slate-700 leading-relaxed">
                  {candidate.skills.join(' · ')}
                </div>
              </div>
            </div>
          </section>

          {/* Recruiter Notes (interactive) */}
          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-display text-[13.5px] font-semibold text-slate-900 mb-3">
              Recruiter Notes
              <span className="ml-2 font-mono text-xs font-normal text-slate-400 tabular-nums">
                ({candidate.notes.length})
              </span>
            </h3>

            <form onSubmit={handleNoteSubmit} className="space-y-2.5">
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add screening impressions, compensation notes, or interview follow-ups..."
                className="w-full rounded-md border border-slate-200 bg-slate-50/50 px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F2942] focus:outline-none focus:ring-1 focus:ring-[#0F2942]/20 resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!noteText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#163A5C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>Save Note</span>
                </button>
              </div>
            </form>

            {candidate.notes.length === 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                No recruiter notes yet for this candidate.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {candidate.notes.map((note) => (
                  <li key={note.id} className="py-3 first:pt-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800">{note.author}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {formatTimestamp(note.timestamp)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(candidate.id, note.id)}
                        aria-label="Delete note"
                        className="p-1 text-slate-400 hover:text-[#B91C1C] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-[13px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {note.text}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recruitment Activity History */}
          <section className="border-t border-slate-100 pt-6 pb-4">
            <h3 className="font-display text-[13.5px] font-semibold text-slate-900 mb-3">
              Activity History
            </h3>
            <ul className="space-y-2.5">
              {[...candidate.statusHistory].reverse().map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs"
                >
                  <div>
                    <span className="font-medium text-slate-800">{item.label}</span>
                    {item.detail && (
                      <span className="text-slate-500"> · {item.detail}</span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {formatTimestamp(item.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
