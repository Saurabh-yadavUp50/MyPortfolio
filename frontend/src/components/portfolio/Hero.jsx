import { m, useReducedMotion } from 'framer-motion';
import {
  Download,
  FileText,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getOptimizedImageUrl, getResumeDownloadUrl } from '../../services/api';
import { isValidSafeHttpUrl } from '../../utils/iconMap';
import { SOCIAL_ICON_ITEMS } from '../common/SocialIcons';

export default function Hero({ profile, resume, settings, isSyncing = false }) {
  const prefersReducedMotion = useReducedMotion();
  const roles = useMemo(() => {
    const list = profile?.animatedRoles?.filter(Boolean);
    return list && list.length > 0
      ? list
      : ['BCA Student', 'Aspiring Data Analyst', 'Business Analyst', 'Data Enthusiast', 'React Developer'];
  }, [profile]);

  const rolesKey = roles.join('|');
  const [animState, setAnimState] = useState(() => ({
    key: rolesKey,
    roleIndex: 0,
    displayedText: roles[0] || '',
    isDeleting: false,
  }));

  const currentRoleIndex = animState.key === rolesKey ? animState.roleIndex : 0;
  const currentDisplayedText =
    animState.key === rolesKey ? animState.displayedText : roles[0] || '';
  const currentIsDeleting = animState.key === rolesKey ? animState.isDeleting : false;

  useEffect(() => {
    if (prefersReducedMotion || roles.length === 0) return;

    const currentRole = roles[currentRoleIndex % roles.length];
    let timeout;

    if (!currentIsDeleting && currentDisplayedText === currentRole) {
      timeout = setTimeout(() => {
        setAnimState({
          key: rolesKey,
          roleIndex: currentRoleIndex,
          displayedText: currentDisplayedText,
          isDeleting: true,
        });
      }, 1700);
    } else if (currentIsDeleting && currentDisplayedText === '') {
      timeout = setTimeout(() => {
        setAnimState({
          key: rolesKey,
          roleIndex: (currentRoleIndex + 1) % roles.length,
          displayedText: '',
          isDeleting: false,
        });
      }, 120);
    } else {
      const speed = currentIsDeleting ? 42 : 78;
      timeout = setTimeout(() => {
        const nextText = currentIsDeleting
          ? currentRole.slice(0, currentDisplayedText.length - 1)
          : currentRole.slice(0, currentDisplayedText.length + 1);
        setAnimState({
          key: rolesKey,
          roleIndex: currentRoleIndex,
          displayedText: nextText,
          isDeleting: currentIsDeleting,
        });
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [
    currentDisplayedText,
    currentIsDeleting,
    currentRoleIndex,
    roles,
    rolesKey,
    prefersReducedMotion,
  ]);

  const visibleRoleText = prefersReducedMotion
    ? roles[0] || ''
    : currentDisplayedText;

  const mergedSocials = {
    ...(settings?.socialLinks || {}),
    ...(profile?.socialLinks || {}),
  };

  const activeSocials = SOCIAL_ICON_ITEMS.filter(({ key }) =>
    isValidSafeHttpUrl(mergedSocials[key])
  );

  const profileImageUrl = getOptimizedImageUrl(profile?.profileImage?.url, { width: 640 });
  const resumeUrl = getResumeDownloadUrl(resume);
  const hasResume = Boolean(resumeUrl);

  return (
    <section
      id="home"
      className="relative overflow-hidden py-14 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-full max-w-4xl -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/15 via-blue-500/10 to-purple-500/15 blur-3xl dark:from-indigo-500/20 dark:via-blue-500/10 dark:to-purple-500/20"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Text, Animated Role, CTAs & Socials */}
        <m.div
          initial={prefersReducedMotion ? false : { y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Open to Data Analytics &amp; Software Opportunities</span>
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
            {profile?.greeting || `Hello, I'm ${profile?.name || 'Saurabh'}`}
          </h1>

          <div
            className="mt-4 flex min-h-[2.25rem] items-center text-lg font-semibold text-indigo-600 sm:text-2xl dark:text-indigo-400"
            aria-live="polite"
          >
            <span>{visibleRoleText}</span>
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-6 w-0.5 animate-pulse bg-indigo-500 dark:bg-indigo-400"
              />
            )}
          </div>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {profile?.headline ||
              'BCA Student & Aspiring Data Analyst turning structured data into clear business insights.'}
          </p>

          {profile?.introduction && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              {profile.introduction}
            </p>
          )}

          {/* Primary Calls to Action */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-500 hover:to-blue-500 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:text-base"
            >
              <Mail className="h-4.5 w-4.5" />
              Contact Me
            </a>

            {hasResume ? (
              <a
                href={resumeUrl}
                download="Saurabh_Resume.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:border-indigo-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:text-base dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800"
              >
                <Download className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                Download Resume
              </a>
            ) : isSyncing ? (
              <span
                aria-busy="true"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-5 py-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
              >
                <FileText className="h-4.5 w-4.5 animate-pulse" />
                Loading Resume...
              </span>
            ) : (
              <span
                aria-disabled="true"
                title="Resume PDF will be available once uploaded by the owner"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-5 py-3 text-sm font-medium text-slate-400 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500"
              >
                <FileText className="h-4.5 w-4.5" />
                Resume Coming Soon
              </span>
            )}
          </div>

          {/* Social Links (only rendered when configured by owner) */}
          {activeSocials.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Connect:
              </span>
              {activeSocials.map(({ key, label, Icon }) => (
                <a
                  key={key}
                  href={mergedSocials[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          )}
        </m.div>

        {/* Right Column: Profile Photo + Prominent Download Resume Card */}
        <m.div
          initial={prefersReducedMotion ? false : { y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center lg:col-span-5"
        >
          <div className="relative w-full max-w-xs sm:max-w-sm">
            {/* Subtle gradient glow behind profile photo */}
            <div
              aria-hidden="true"
              className="absolute -inset-1.5 rounded-3xl bg-gradient-to-tr from-indigo-500 via-blue-500 to-purple-500 opacity-30 blur-lg dark:opacity-45"
            />
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-3 shadow-xl dark:border-slate-700/80 dark:bg-slate-900">
              <div className="aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 via-indigo-50 to-blue-100 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950/60">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt={`${profile?.name || 'Saurabh'} profile portrait`}
                    width={400}
                    height={400}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : isSyncing ? (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/10 via-slate-800/40 to-blue-500/10 animate-pulse">
                    <User className="h-14 w-14 text-indigo-400/50" />
                  </div>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600/15 to-blue-600/20 text-indigo-600 ring-2 ring-indigo-500/20 dark:text-indigo-300">
                      <User className="h-12 w-12" />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Profile Photo Placeholder
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Upload photo from Admin Dashboard
                    </p>
                  </div>
                )}
              </div>

              {/* Visually prominent Resume Download bar right below the profile picture */}
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-3 dark:border-slate-700/70 dark:bg-slate-800/70">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Curriculum Vitae
                  </p>
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {hasResume
                      ? resume.filename || 'Resume.pdf'
                      : isSyncing
                        ? 'Checking resume...'
                        : 'No PDF uploaded yet'}
                  </p>
                </div>

                {hasResume ? (
                  <a
                    href={resumeUrl}
                    download="Saurabh_Resume.pdf"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                    Pending
                  </span>
                )}
              </div>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  );
}
