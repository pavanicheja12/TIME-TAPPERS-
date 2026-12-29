import { FormEvent, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { RecruiterSettings } from '../types/candidate';

interface SettingsViewProps {
  settings: RecruiterSettings;
  onSave: (next: RecruiterSettings) => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  onSave,
  onResetDemoData,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<RecruiterSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="card-surface rounded-xl divide-y divide-slate-200 overflow-hidden"
      >
        {/* Recruiter identity */}
        <section className="p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-slate-900">
              Recruiter Profile
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Displayed on recruiter notes and sidebar workspace details.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={draft.recruiterName}
                onChange={(e) =>
                  setDraft({ ...draft, recruiterName: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Role Title
              </label>
              <input
                type="text"
                value={draft.recruiterTitle}
                onChange={(e) =>
                  setDraft({ ...draft, recruiterTitle: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Work Email
              </label>
              <input
                type="email"
                value={draft.recruiterEmail}
                onChange={(e) =>
                  setDraft({ ...draft, recruiterEmail: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Interview defaults */}
        <section className="p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-slate-900">
              Scheduling Defaults
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pre-filled automatically when opening the interview scheduler.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Default Interviewer
              </label>
              <input
                type="text"
                value={draft.defaultInterviewer}
                onChange={(e) =>
                  setDraft({ ...draft, defaultInterviewer: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Default Duration
              </label>
              <select
                value={draft.defaultDuration}
                onChange={(e) =>
                  setDraft({ ...draft, defaultDuration: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
              >
                <option value="30 min">30 min</option>
                <option value="45 min">45 min</option>
                <option value="60 min">60 min</option>
                <option value="90 min">90 min</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Default Meeting URL Prefix
              </label>
              <input
                type="text"
                value={draft.defaultMeetingTemplate}
                onChange={(e) =>
                  setDraft({ ...draft, defaultMeetingTemplate: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 px-3 text-[13px] font-mono text-slate-900 focus:border-[#0F2942] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Display preferences */}
        <section className="p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-slate-900">
              Table & Compensation Display
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize how candidate figures appear across tables and profiles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                CTC Display Format
              </label>
              <select
                value={draft.currencyDisplay}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    currencyDisplay: e.target.value as 'INR' | 'USD',
                  })
                }
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] text-slate-900 focus:border-[#0F2942] focus:outline-none"
              >
                <option value="INR">INR (₹ LPA)</option>
                <option value="USD">USD Equivalent ($k / yr)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Default Rows Per Page
              </label>
              <select
                value={draft.rowsPerPage}
                onChange={(e) =>
                  setDraft({ ...draft, rowsPerPage: Number(e.target.value) })
                }
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] font-mono text-slate-900 focus:border-[#0F2942] focus:outline-none"
              >
                <option value={8}>8 rows</option>
                <option value={12}>12 rows</option>
                <option value={20}>20 rows</option>
              </select>
            </div>
          </div>
        </section>

        {/* Save footer */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50/60 flex items-center justify-between gap-3">
          <div className="text-xs text-[#15803D] font-medium flex items-center gap-1.5">
            {savedNotice && (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Preferences saved</span>
              </>
            )}
          </div>
          <button
            type="submit"
            className="h-9 px-4 rounded-md bg-[#0F2942] text-xs font-semibold text-white hover:bg-[#163A5C] transition-colors"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Prototype data reset */}
      <section className="card-surface rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-[14.5px] font-semibold text-slate-900">
            Reset Sample Data
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-md">
            Restore all 16 original fictional candidates, statuses, notes, and scheduled interviews
            to their initial state.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Data</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 px-3 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setConfirmReset(false);
              }}
              className="h-9 px-3 rounded-md bg-[#B91C1C] text-xs font-semibold text-white hover:bg-[#991B1B]"
            >
              Confirm Reset
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
