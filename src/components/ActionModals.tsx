import { FormEvent, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, PauseCircle, UserPlus, X, XCircle } from 'lucide-react';
import {
  Candidate,
  InterviewDetails,
  InterviewType,
  RecruiterSettings,
} from '../types/candidate';
import { REJECTION_REASONS } from '../data/mockCandidates';
import {
  formatCTC,
  formatExperience,
  formatTenureLong,
  getNextBusinessDay,
} from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

/* -------------------------------------------------------------------------- */
/*  Reusable Modal Shell                                                      */
/* -------------------------------------------------------------------------- */
function ModalShell({
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-lg bg-white border border-slate-200 shadow-xl animate-modal-in overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="modal-heading"
              className="font-display text-[16px] font-bold text-slate-900 leading-snug"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-slate-400 hover:text-slate-800 rounded-md hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Schedule / Reschedule Interview Modal                                     */
/* -------------------------------------------------------------------------- */
const INTERVIEW_TYPES: InterviewType[] = [
  'Video Call',
  'Phone Screen',
  'Technical Panel',
  'In-Person',
];

const TIME_PRESETS = ['10:00', '11:30', '14:00', '15:30', '17:00'];

export function ScheduleInterviewModal({
  candidate,
  settings,
  onClose,
  onSave,
}: {
  candidate: Candidate | null;
  settings: RecruiterSettings;
  onClose: () => void;
  onSave: (candidateId: string, interview: InterviewDetails) => void;
}) {
  const [date, setDate] = useState(getNextBusinessDay());
  const [time, setTime] = useState('11:00');
  const [duration, setDuration] = useState(settings.defaultDuration);
  const [type, setType] = useState<InterviewType>('Video Call');
  const [interviewer, setInterviewer] = useState(settings.defaultInterviewer);
  const [meetingDetails, setMeetingDetails] = useState(
    settings.defaultMeetingTemplate
  );
  const [agenda, setAgenda] = useState('');

  useEffect(() => {
    if (!candidate) return;
    if (candidate.interview) {
      setDate(candidate.interview.date);
      setTime(candidate.interview.time);
      setDuration(candidate.interview.duration);
      setType(candidate.interview.type);
      setInterviewer(candidate.interview.interviewer);
      setMeetingDetails(candidate.interview.meetingDetails);
      setAgenda(candidate.interview.agenda ?? '');
    } else {
      const slug = candidate.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      setDate(getNextBusinessDay());
      setTime('11:00');
      setDuration(settings.defaultDuration);
      setType('Video Call');
      setInterviewer(settings.defaultInterviewer);
      setMeetingDetails(`${settings.defaultMeetingTemplate}-${slug}`);
      setAgenda(`Role discussion for ${candidate.roleApplied} and prior experience walkthrough.`);
    }
  }, [candidate, settings]);

  if (!candidate) return null;

  const isReschedule = Boolean(candidate.interview);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!date || !time || !interviewer.trim() || !meetingDetails.trim()) return;
    onSave(candidate.id, {
      date,
      time,
      duration,
      type,
      interviewer: interviewer.trim(),
      meetingDetails: meetingDetails.trim(),
      agenda: agenda.trim() || undefined,
      scheduledAt: new Date().toISOString(),
    });
  };

  const handleTypeChange = (nextType: InterviewType) => {
    setType(nextType);
    if (nextType === 'Phone Screen' && !meetingDetails.includes('+91')) {
      setMeetingDetails(`${candidate.phone} (Direct dial)`);
    } else if (nextType === 'In-Person' && meetingDetails.startsWith('http')) {
      setMeetingDetails('TimeTappers HQ, Indiranagar, Bengaluru · Room 3B');
    } else if (
      (nextType === 'Video Call' || nextType === 'Technical Panel') &&
      !meetingDetails.startsWith('http')
    ) {
      const slug = candidate.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      setMeetingDetails(`${settings.defaultMeetingTemplate}-${slug}`);
    }
  };

  return (
    <ModalShell
      title={isReschedule ? 'Reschedule Interview' : 'Schedule Interview'}
      subtitle={`${candidate.name} · ${candidate.roleApplied}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Interview Date *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums text-slate-900 focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Time *
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums text-slate-900 focus:border-[#0F2942] focus:outline-none"
            />
          </div>
        </div>

        {/* Quick time slot buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500 mr-1">Quick slots:</span>
          {TIME_PRESETS.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setTime(slot)}
              className={`px-2 py-1 rounded text-[11.5px] font-mono tabular-nums border transition-colors ${
                time === slot
                  ? 'bg-[#F2F6FA] border-[#0F2942] text-[#0F2942] font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Interview Type *
            </label>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as InterviewType)}
              className="w-full h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
            >
              {INTERVIEW_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Duration *
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
            >
              <option value="30 min">30 min</option>
              <option value="45 min">45 min</option>
              <option value="60 min">60 min</option>
              <option value="90 min">90 min</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Interviewer / Panel *
          </label>
          <input
            type="text"
            required
            value={interviewer}
            onChange={(e) => setInterviewer(e.target.value)}
            placeholder="e.g., Karthik Subramanian"
            className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {type === 'In-Person'
              ? 'Office Address & Room *'
              : type === 'Phone Screen'
                ? 'Dial-in / Phone Number *'
                : 'Meeting Link / Details *'}
          </label>
          <input
            type="text"
            required
            value={meetingDetails}
            onChange={(e) => setMeetingDetails(e.target.value)}
            placeholder="https://meet.timetappers.com/..."
            className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Agenda / Notes (Optional)
          </label>
          <textarea
            rows={2}
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
            placeholder="Topics to cover, case study instructions, or reminders..."
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#0F2942] text-xs font-semibold text-white hover:bg-[#163A5C] transition-colors"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>{isReschedule ? 'Save Changes' : 'Confirm Interview'}</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reject Candidate Confirmation Modal                                       */
/* -------------------------------------------------------------------------- */
export function RejectCandidateModal({
  candidate,
  onClose,
  onConfirm,
}: {
  candidate: Candidate | null;
  onClose: () => void;
  onConfirm: (candidateId: string, reason?: string) => void;
}) {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  useEffect(() => {
    if (!candidate) return;
    if (candidate.rejectionReason) {
      if (REJECTION_REASONS.includes(candidate.rejectionReason)) {
        setSelectedReason(candidate.rejectionReason);
        setCustomReason('');
      } else {
        setSelectedReason('Other');
        setCustomReason(candidate.rejectionReason);
      }
    } else {
      setSelectedReason('');
      setCustomReason('');
    }
  }, [candidate]);

  if (!candidate) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const finalReason =
      selectedReason === 'Other'
        ? customReason.trim()
        : customReason.trim() || selectedReason || undefined;
    onConfirm(candidate.id, finalReason);
  };

  return (
    <ModalShell
      title="Reject Candidate"
      subtitle={`${candidate.name} · ${candidate.currentDesignation} at ${candidate.currentCompany}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <p className="text-[13px] text-slate-600 leading-relaxed">
          This will mark <span className="font-semibold text-slate-900">{candidate.name}</span> as{' '}
          <span className="font-medium text-[#B91C1C]">Rejected</span> and move their profile to
          the Rejected section. You can undo or reconsider them later.
        </p>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Rejection Reason (Optional)
          </label>
          <select
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
            className="w-full h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
          >
            <option value="">Select a reason (optional)</option>
            {REJECTION_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
            <option value="Other">Other / Custom note</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Additional Context (Optional)
          </label>
          <textarea
            rows={2}
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Record brief rationale for future reference..."
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#B91C1C] text-xs font-semibold text-white hover:bg-[#991B1B] transition-colors"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Confirm Rejection</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Place Candidate On Hold Modal                                             */
/* -------------------------------------------------------------------------- */
export function HoldCandidateModal({
  candidate,
  onClose,
  onConfirm,
}: {
  candidate: Candidate | null;
  onClose: () => void;
  onConfirm: (candidateId: string, note?: string, revisitDate?: string) => void;
}) {
  const [note, setNote] = useState('');
  const [revisitDate, setRevisitDate] = useState('');

  useEffect(() => {
    if (!candidate) return;
    setNote(candidate.holdNote ?? '');
    setRevisitDate(candidate.holdRevisitDate ?? '');
  }, [candidate]);

  if (!candidate) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirm(candidate.id, note.trim() || undefined, revisitDate || undefined);
  };

  return (
    <ModalShell
      title="Place Candidate on Hold"
      subtitle={`${candidate.name} · ${candidate.roleApplied}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <p className="text-[13px] text-slate-600 leading-relaxed">
          Move <span className="font-semibold text-slate-900">{candidate.name}</span> to{' '}
          <span className="font-medium text-[#B45309]">On Hold</span> so your team can revisit
          their profile later without losing context.
        </p>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Revisit Date (Optional)
          </label>
          <input
            type="date"
            value={revisitDate}
            onChange={(e) => setRevisitDate(e.target.value)}
            className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums text-slate-900 focus:border-[#0F2942] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Hold Note (Optional)
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Waiting on Q1 headcount approval or hiring manager feedback..."
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#B45309] text-xs font-semibold text-white hover:bg-[#92400E] transition-colors"
          >
            <PauseCircle className="h-3.5 w-3.5" />
            <span>Place on Hold</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Side-by-Side Candidate Comparison Modal                                   */
/* -------------------------------------------------------------------------- */
export function CompareCandidatesModal({
  candidates,
  currency,
  onClose,
  onShortlist,
  onOpenSchedule,
  onSelectCandidate,
}: {
  candidates: Candidate[];
  currency: 'INR' | 'USD';
  onClose: () => void;
  onShortlist: (candidate: Candidate) => void;
  onOpenSchedule: (candidate: Candidate) => void;
  onSelectCandidate: (candidate: Candidate) => void;
}) {
  if (candidates.length < 2) return null;

  const rows: Array<{ label: string; render: (c: Candidate) => React.ReactNode }> = [
    { label: 'Status', render: (c) => <StatusBadge status={c.status} /> },
    { label: 'Role Applied', render: (c) => c.roleApplied },
    {
      label: 'Total Experience',
      render: (c) => (
        <span className="font-mono tabular-nums font-medium">
          {formatExperience(c.totalExperienceYears)}
        </span>
      ),
    },
    { label: 'Current Company', render: (c) => <span className="font-medium text-slate-900">{c.currentCompany}</span> },
    { label: 'Current Designation', render: (c) => c.currentDesignation },
    { label: 'Current Location', render: (c) => c.currentLocation },
    {
      label: 'Current CTC',
      render: (c) => (
        <span className="font-mono tabular-nums font-semibold text-slate-900">
          {formatCTC(c.currentCtcLpa, currency)}
        </span>
      ),
    },
    {
      label: 'Expected CTC',
      render: (c) => (
        <span className="font-mono tabular-nums">
          {formatCTC(c.expectedCtcLpa, currency)}
        </span>
      ),
    },
    {
      label: 'Current Tenure',
      render: (c) => (
        <span className="font-mono tabular-nums">
          {formatTenureLong(c.currentTenureMonths)}
        </span>
      ),
    },
    { label: 'Notice Period', render: (c) => c.noticePeriod },
    {
      label: 'Reason for Change',
      render: (c) => (
        <p className="text-xs leading-relaxed text-slate-600">{c.reasonForChange}</p>
      ),
    },
    {
      label: 'Key Skills',
      render: (c) => <span className="text-xs text-slate-600">{c.skills.join(' · ')}</span>,
    },
  ];

  return (
    <ModalShell
      title="Compare Candidates"
      subtitle={`Side-by-side overview of ${candidates.length} selected applicants`}
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="w-[170px] py-3.5 px-5 text-xs font-medium text-slate-500">
                Attribute
              </th>
              {candidates.map((c) => (
                <th key={c.id} className="py-3.5 px-4 align-top">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectCandidate(c);
                    }}
                    className="text-left group"
                  >
                    <div className="font-display text-[14px] font-bold text-[#0F2942] group-hover:text-[#1D4ED8] group-hover:underline">
                      {c.name}
                    </div>
                    <div className="text-[11.5px] font-normal text-slate-500 font-mono mt-0.5">
                      {c.id}
                    </div>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[13px]">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="py-3 px-5 text-xs font-medium text-slate-500 align-top whitespace-nowrap">
                  {row.label}
                </td>
                {candidates.map((c) => (
                  <td key={c.id} className="py-3 px-4 text-slate-700 align-top">
                    {row.render(c)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="bg-slate-50/70">
              <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                Quick Action
              </td>
              {candidates.map((c) => (
                <td key={c.id} className="py-3.5 px-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onShortlist(c)}
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-[#15803D] hover:bg-[#F0FDF4]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{c.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSchedule(c);
                      }}
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#0F2942] text-xs font-medium text-white hover:bg-[#163A5C]"
                    >
                      <span>Schedule</span>
                    </button>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Add New Applicant Modal                                                   */
/* -------------------------------------------------------------------------- */
export function AddApplicantModal({
  isOpen,
  onClose,
  onAdd,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (candidate: Candidate) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleApplied, setRoleApplied] = useState('');
  const [totalExperienceYears, setTotalExperienceYears] = useState('4.5');
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentDesignation, setCurrentDesignation] = useState('');
  const [currentLocation, setCurrentLocation] = useState('Bengaluru');
  const [currentCtcLpa, setCurrentCtcLpa] = useState('24');
  const [expectedCtcLpa, setExpectedCtcLpa] = useState('30');
  const [currentTenureMonths, setCurrentTenureMonths] = useState('24');
  const [noticePeriod, setNoticePeriod] = useState('30 days');
  const [reasonForChange, setReasonForChange] = useState('');
  const [skills, setSkills] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !currentCompany.trim() ||
      !currentDesignation.trim() ||
      !reasonForChange.trim()
    ) {
      return;
    }

    const nowIso = new Date().toISOString();
    const expNum = Math.max(0.1, Number(totalExperienceYears) || 1);
    const ctcNum = Math.max(1, Number(currentCtcLpa) || 10);
    const expectedNum = Math.max(ctcNum, Number(expectedCtcLpa) || ctcNum + 4);
    const tenureNum = Math.max(1, Math.round(Number(currentTenureMonths) || 12));

    const newCandidate: Candidate = {
      id: `TT-${Math.floor(1100 + Math.random() * 8800)}`,
      name: name.trim(),
      email:
        email.trim() ||
        `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')}@example.com`,
      phone: phone.trim() || '+91 98000 00000',
      roleApplied: roleApplied.trim() || currentDesignation.trim(),
      source: 'Manual Entry',
      appliedDate: nowIso.slice(0, 10),
      totalExperienceYears: expNum,
      currentCompany: currentCompany.trim(),
      currentDesignation: currentDesignation.trim(),
      currentLocation: currentLocation.trim() || 'Remote',
      currentCtcLpa: ctcNum,
      expectedCtcLpa: expectedNum,
      currentTenureMonths: tenureNum,
      noticePeriod: noticePeriod.trim() || '30 days',
      reasonForChange: reasonForChange.trim(),
      skills: skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      education: {
        degree: 'Bachelor’s Degree',
        institution: 'To be confirmed',
        year: '—',
      },
      summary: `Added directly by recruiter for ${roleApplied.trim() || currentDesignation.trim()}. Currently working as ${currentDesignation.trim()} at ${currentCompany.trim()}.`,
      experienceHistory: [
        {
          company: currentCompany.trim(),
          designation: currentDesignation.trim(),
          period: 'Current',
          duration: formatTenureLong(tenureNum),
          highlights: reasonForChange.trim(),
        },
      ],
      status: 'new',
      notes: [],
      statusHistory: [
        {
          id: `h-${Date.now()}`,
          status: 'new',
          label: 'Applicant added',
          timestamp: nowIso,
          detail: 'Added via Recruiter Dashboard',
        },
      ],
    };

    onAdd(newCandidate);
    setName('');
    setEmail('');
    setPhone('');
    setRoleApplied('');
    setCurrentCompany('');
    setCurrentDesignation('');
    setReasonForChange('');
    setSkills('');
    onClose();
  };

  return (
    <ModalShell
      title="Add Applicant"
      subtitle="Enter all core candidate details to add them to the review queue"
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Candidate Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Tanvi Deshpande"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Role Applied *
            </label>
            <input
              type="text"
              required
              value={roleApplied}
              onChange={(e) => setRoleApplied(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Company *
            </label>
            <input
              type="text"
              required
              value={currentCompany}
              onChange={(e) => setCurrentCompany(e.target.value)}
              placeholder="e.g., Freshworks"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Designation *
            </label>
            <input
              type="text"
              required
              value={currentDesignation}
              onChange={(e) => setCurrentDesignation(e.target.value)}
              placeholder="e.g., Software Engineer II"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Total Experience (Years) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              value={totalExperienceYears}
              onChange={(e) => setTotalExperienceYears(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums focus:border-[#0F2942] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Location *
            </label>
            <input
              type="text"
              required
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              placeholder="e.g., Bengaluru"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current CTC (LPA) *
            </label>
            <input
              type="number"
              step="0.5"
              min="1"
              required
              value={currentCtcLpa}
              onChange={(e) => setCurrentCtcLpa(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums focus:border-[#0F2942] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Expected CTC (LPA)
            </label>
            <input
              type="number"
              step="0.5"
              min="1"
              value={expectedCtcLpa}
              onChange={(e) => setExpectedCtcLpa(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Company Tenure (Months) *
            </label>
            <input
              type="number"
              min="1"
              required
              value={currentTenureMonths}
              onChange={(e) => setCurrentTenureMonths(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums focus:border-[#0F2942] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Notice Period
            </label>
            <input
              type="text"
              value={noticePeriod}
              onChange={(e) => setNoticePeriod(e.target.value)}
              placeholder="e.g., 30 days"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="candidate@example.com"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98000 00000"
              className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono tabular-nums focus:border-[#0F2942] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Reason for Change *
          </label>
          <textarea
            rows={2}
            required
            value={reasonForChange}
            onChange={(e) => setReasonForChange(e.target.value)}
            placeholder="Why is this candidate exploring new opportunities?"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-[13px] focus:border-[#0F2942] focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Key Skills (comma-separated)
          </label>
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="React, TypeScript, Design Systems"
            className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] focus:border-[#0F2942] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#0F2942] text-xs font-semibold text-white hover:bg-[#163A5C] transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Add to Pipeline</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
