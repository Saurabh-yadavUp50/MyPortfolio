import {
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';

export default function OverviewPanel({ stats, onNavigate }) {
  const cards = [
    {
      label: 'Projects',
      value: stats.projectsCount,
      tab: 'projects',
      Icon: Briefcase,
      color: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/15',
    },
    {
      label: 'Skills',
      value: stats.skillsCount,
      tab: 'skills',
      Icon: Sparkles,
      color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/15',
    },
    {
      label: 'Education Entries',
      value: stats.educationCount,
      tab: 'education',
      Icon: GraduationCap,
      color: 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-500/15',
    },
    {
      label: 'Unread Messages',
      value: stats.unreadMessages,
      tab: 'messages',
      Icon: Mail,
      color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, tab, Icon, color }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(tab)}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 cursor-pointer dark:border-slate-800 dark:bg-slate-900/75 dark:hover:border-indigo-500/40"
          >
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                {label}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                {value}
              </p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Profile Status
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {stats.profileConfigured
                    ? `Active profile: ${stats.profileName}`
                    : 'Not saved in MongoDB yet'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 cursor-pointer dark:border-slate-700 dark:text-slate-200"
            >
              Edit Profile
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Resume PDF Status
                </h2>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {stats.resumeFilename ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      {stats.resumeFilename}
                    </>
                  ) : (
                    'No resume PDF uploaded yet'
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resume')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 cursor-pointer dark:border-slate-700 dark:text-slate-200"
            >
              Manage Resume
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
