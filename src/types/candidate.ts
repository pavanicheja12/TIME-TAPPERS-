export type CandidateStatus =
  | 'new'
  | 'shortlisted'
  | 'on_hold'
  | 'scheduled'
  | 'rejected';

export type NavSection =
  | 'dashboard'
  | 'applicants'
  | 'shortlisted'
  | 'on_hold'
  | 'interviews'
  | 'rejected'
  | 'settings';

export type InterviewType =
  | 'Video Call'
  | 'Phone Screen'
  | 'Technical Panel'
  | 'In-Person';

export interface InterviewDetails {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  duration: string; // e.g., '45 min'
  type: InterviewType;
  interviewer: string;
  meetingDetails: string;
  agenda?: string;
  scheduledAt: string; // ISO string
}

export interface RecruiterNote {
  id: string;
  author: string;
  timestamp: string; // ISO string
  text: string;
}

export interface ExperienceItem {
  company: string;
  designation: string;
  period: string;
  duration: string;
  highlights: string;
}

export interface StatusHistoryItem {
  id: string;
  status: CandidateStatus;
  label: string;
  timestamp: string; // ISO string
  detail?: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  roleApplied: string;
  source: string;
  appliedDate: string; // YYYY-MM-DD

  // The 8 core required variables
  totalExperienceYears: number;
  currentCompany: string;
  currentDesignation: string;
  currentLocation: string;
  currentCtcLpa: number;
  currentTenureMonths: number;
  reasonForChange: string;

  // Extended profile context
  expectedCtcLpa: number;
  noticePeriod: string;
  skills: string[];
  education: {
    degree: string;
    institution: string;
    year: string;
  };
  summary: string;
  experienceHistory: ExperienceItem[];

  // Recruitment state
  status: CandidateStatus;
  rejectionReason?: string;
  holdNote?: string;
  holdRevisitDate?: string;
  interview?: InterviewDetails;
  notes: RecruiterNote[];
  statusHistory: StatusHistoryItem[];
}

export type SortOption =
  | 'newest'
  | 'name_asc'
  | 'exp_desc'
  | 'exp_asc'
  | 'ctc_desc'
  | 'ctc_asc'
  | 'tenure_desc'
  | 'tenure_asc';

export type ExperienceFilter = 'all' | '0-3' | '3-6' | '6-9' | '9+';

export interface FilterState {
  search: string;
  status: CandidateStatus | 'all';
  experience: ExperienceFilter;
  location: string;
  sortBy: SortOption;
}

export interface RecruiterSettings {
  recruiterName: string;
  recruiterTitle: string;
  recruiterEmail: string;
  defaultDuration: string;
  defaultInterviewer: string;
  defaultMeetingTemplate: string;
  currencyDisplay: 'INR' | 'USD';
  rowsPerPage: number;
}
