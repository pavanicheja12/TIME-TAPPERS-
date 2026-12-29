import {
  CalendarCheck,
  CheckCircle2,
  LayoutDashboard,
  PauseCircle,
  Settings,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { NavSection, RecruiterSettings } from '../types/candidate';
import { getInitials } from '../utils/formatters';

interface PipelineCounts {
  total: number;
  shortlisted: number;
  onHold: number;
  scheduled: number;
  rejected: number;
}

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  counts: PipelineCounts;
  settings: RecruiterSettings;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  Icon: typeof LayoutDashboard;
  countKey?: keyof PipelineCounts;
}

const PRIMARY_NAV: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'applicants', label: 'All Applicants', Icon: Users, countKey: 'total' },
  { id: 'shortlisted', label: 'Shortlisted', Icon: CheckCircle2, countKey: 'shortlisted' },
  { id: 'on_hold', label: 'On Hold', Icon: PauseCircle, countKey: 'onHold' },
  { id: 'interviews', label: 'Interviews Scheduled', Icon: CalendarCheck, countKey: 'scheduled' },
  { id: 'rejected', label: 'Rejected', Icon: XCircle, countKey: 'rejected' },
];

export function TimeTappersMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="7" fill="#1D63B8" />
      <circle cx="14" cy="14" r="7.2" stroke="#FFFFFF" strokeWidth="1.9" />
      <path
        d="M14 9.7V14L17 15.8"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sidebar({
  activeSection,
  onSelectSection,
  counts,
  settings,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#0B1F36] text-white border-r border-[#122D4C]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 rounded"
        >
          <TimeTappersMark />
          <span className="font-display text-[17.5px] font-bold tracking-tight text-white whitespace-nowrap">
            TimeTappers
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-md hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main navigation */}
      <nav
        aria-label="Recruiter navigation"
        className="flex-1 overflow-y-auto sidebar-scroll px-3.5 py-5"
      >
        <div className="px-2.5 pb-2.5 text-[11px] font-medium tracking-wide text-slate-400/90">
          Recruitment
        </div>
        <ul className="space-y-1">
          {PRIMARY_NAV.map(({ id, label, Icon, countKey }) => {
            const isActive = activeSection === id;
            const countValue = countKey ? counts[countKey] : undefined;

            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[13.5px] transition-all whitespace-nowrap min-h-[40px] ${
                    isActive
                      ? 'bg-white/[0.13] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'text-slate-300/90 hover:bg-white/[0.06] hover:text-white font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                        isActive ? 'text-sky-300' : 'text-slate-400'
                      }`}
                      strokeWidth={isActive ? 2.1 : 1.75}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  {countValue !== undefined && (
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isActive
                          ? 'text-white font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      {countValue}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-7 pt-5 border-t border-white/[0.08]">
          <div className="px-2.5 pb-2.5 text-[11px] font-medium tracking-wide text-slate-400/90">
            Workspace
          </div>
          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13.5px] transition-all whitespace-nowrap min-h-[40px] ${
              activeSection === 'settings'
                ? 'bg-white/[0.13] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'text-slate-300/90 hover:bg-white/[0.06] hover:text-white font-medium'
            }`}
          >
            <Settings
              className={`h-[17px] w-[17px] shrink-0 ${
                activeSection === 'settings' ? 'text-sky-300' : 'text-slate-400'
              }`}
              strokeWidth={activeSection === 'settings' ? 2.1 : 1.75}
            />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* Recruiter profile footer */}
      <div className="border-t border-white/[0.08] px-4 py-4 shrink-0 bg-[#071525]/60">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D63B8] text-[12px] font-semibold text-white shrink-0 font-display ring-1 ring-white/15"
            aria-hidden="true"
          >
            {getInitials(settings.recruiterName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white leading-tight">
              {settings.recruiterName}
            </p>
            <p className="truncate text-[11.5px] text-slate-400 leading-tight mt-0.5">
              {settings.recruiterTitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#071525]/55 backdrop-blur-[1px] animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[82vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
