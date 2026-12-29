import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import { CandidateStatus } from '../types/candidate';
import { STATUS_LABELS } from '../utils/formatters';

interface StatusBadgeProps {
  status: CandidateStatus;
  size?: 'sm' | 'md';
  onDark?: boolean;
}

const STATUS_STYLES: Record<
  CandidateStatus,
  { text: string; darkText: string; iconBg: string; Icon: typeof Clock }
> = {
  new: {
    text: 'text-slate-600',
    darkText: 'text-slate-200',
    iconBg: 'bg-slate-100 text-slate-600',
    Icon: Clock,
  },
  shortlisted: {
    text: 'text-[#15803D]',
    darkText: 'text-emerald-300',
    iconBg: 'bg-emerald-50 text-[#15803D]',
    Icon: CheckCircle2,
  },
  on_hold: {
    text: 'text-[#B45309]',
    darkText: 'text-amber-300',
    iconBg: 'bg-amber-50 text-[#B45309]',
    Icon: PauseCircle,
  },
  scheduled: {
    text: 'text-[#1D4ED8]',
    darkText: 'text-sky-300',
    iconBg: 'bg-blue-50 text-[#1D4ED8]',
    Icon: CalendarCheck,
  },
  rejected: {
    text: 'text-[#B91C1C]',
    darkText: 'text-rose-300',
    iconBg: 'bg-red-50 text-[#B91C1C]',
    Icon: XCircle,
  },
};

export function StatusBadge({
  status,
  size = 'sm',
  onDark = false,
}: StatusBadgeProps) {
  const { text, darkText, Icon } = STATUS_STYLES[status];
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const textSize = size === 'md' ? 'text-[13px]' : 'text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap shrink-0 ${
        onDark ? darkText : text
      } ${textSize}`}
    >
      <Icon className={`${iconSize} shrink-0`} strokeWidth={2.1} aria-hidden="true" />
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
}
