import { Candidate, CandidateStatus } from '../types/candidate';

export function formatExperience(years: number): string {
  const whole = Math.floor(years);
  const decimals = years - whole;
  if (decimals < 0.08) return `${whole} yr${whole === 1 ? '' : 's'}`;
  return `${years.toFixed(1)} yrs`;
}

export function formatTenure(months: number): string {
  if (months < 12) {
    return `${months} mo${months === 1 ? '' : 's'}`;
  }
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) {
    return `${years} yr${years === 1 ? '' : 's'}`;
  }
  return `${years}y ${rem}m`;
}

export function formatTenureLong(months: number): string {
  if (months < 12) {
    return `${months} month${months === 1 ? '' : 's'}`;
  }
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const yearStr = `${years} yr${years === 1 ? '' : 's'}`;
  if (rem === 0) return yearStr;
  return `${yearStr} ${rem} mo${rem === 1 ? '' : 's'}`;
}

export function formatCTC(lpa: number, currency: 'INR' | 'USD' = 'INR'): string {
  if (currency === 'USD') {
    // Approximate illustrative conversion for international recruiter view
    const usdK = Math.round(lpa * 1.2 * 2); // e.g., 40 LPA -> ~$96k
    return `$${usdK}k`;
  }
  return `₹${lpa % 1 === 0 ? lpa.toFixed(0) : lpa.toFixed(1)} LPA`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  'bg-[#E8F0FA] text-[#173A63] border-[#D1E1F5]',
  'bg-[#E9F5EE] text-[#165A35] border-[#CDE8D8]',
  'bg-[#F1EFFB] text-[#3B2E7A] border-[#DED9F4]',
  'bg-[#FDF2E6] text-[#854614] border-[#F4DFC8]',
  'bg-[#E8F4F5] text-[#13555C] border-[#CBE5E7]',
  'bg-[#EEF1F5] text-[#334155] border-[#DCE2EA]',
];

export function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export function getDateTileParts(dateStr: string): { month: string; day: string; weekday: string } {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { month: '—', day: '—', weekday: '' };
  }
  return {
    month: parsed.toLocaleDateString('en-US', { month: 'short' }),
    day: String(parsed.getDate()).padStart(2, '0'),
    weekday: parsed.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDisplayTime(timeStr: string): string {
  if (!timeStr) return '—';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const STATUS_LABELS: Record<CandidateStatus, string> = {
  new: 'In Review',
  shortlisted: 'Shortlisted',
  on_hold: 'On Hold',
  scheduled: 'Scheduled',
  rejected: 'Rejected',
};

export function getNextBusinessDay(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function exportCandidatesToCSV(
  candidates: Candidate[],
  currency: 'INR' | 'USD'
): void {
  const headers = [
    'ID',
    'Candidate Name',
    'Role Applied',
    'Total Experience (Years)',
    'Current Company',
    'Current Designation',
    'Current Location',
    `Current CTC (${currency})`,
    'Current Tenure',
    'Reason for Change',
    'Status',
    'Interview Date',
    'Rejection Reason',
  ];

  const escape = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = candidates.map((c) => [
    c.id,
    c.name,
    c.roleApplied,
    c.totalExperienceYears.toFixed(1),
    c.currentCompany,
    c.currentDesignation,
    c.currentLocation,
    formatCTC(c.currentCtcLpa, currency),
    formatTenure(c.currentTenureMonths),
    c.reasonForChange,
    STATUS_LABELS[c.status],
    c.interview ? `${c.interview.date} ${c.interview.time}` : '',
    c.rejectionReason ?? '',
  ]);

  const csvContent = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `timetappers-applicants-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function isUrlLike(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}
