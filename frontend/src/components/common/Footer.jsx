import { ArrowUp } from 'lucide-react';
import { isValidSafeHttpUrl } from '../../utils/iconMap';
import { SOCIAL_ICON_ITEMS } from './SocialIcons';

export default function Footer({ settings, profile }) {
  const mergedSocials = {
    ...(profile?.socialLinks || {}),
    ...(settings?.socialLinks || {}),
  };

  const activeSocials = SOCIAL_ICON_ITEMS.filter(({ key }) =>
    isValidSafeHttpUrl(mergedSocials[key])
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200/80 bg-white/70 py-10 dark:border-slate-800/80 dark:bg-[#090E1A]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <a
              href="#home"
              className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-blue-500 text-xs font-extrabold text-white">
                S
              </span>
              Saurabh Portfolio
            </a>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {settings?.footerText || '© 2026 Saurabh Portfolio. Built with MERN Stack.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
            <a href="#home" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Home
            </a>
            <a href="#about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              About
            </a>
            <a href="#education" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Education
            </a>
            <a href="#skills" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Skills
            </a>
            <a href="#projects" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Projects
            </a>
            <a href="#contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            {activeSocials.map(({ key, label, Icon }) => (
              <a
                key={key}
                href={mergedSocials[key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              title="Back to top"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              Top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
