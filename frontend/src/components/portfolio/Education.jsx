import { m, useReducedMotion } from 'framer-motion';
import { Calendar, GraduationCap } from 'lucide-react';
import { getOptimizedImageUrl } from '../../services/api';

export default function Education({ education = [] }) {
  const prefersReducedMotion = useReducedMotion();
  const sorted = [...education].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  return (
    <section id="education" className="border-t border-slate-200/70 py-16 sm:py-20 dark:border-slate-800/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0.85, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.3 }}
        >
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            Academic Background
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Education
          </h2>

          {sorted.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              Education entries can be added from the Admin Dashboard.
            </p>
          ) : (
            <div className="relative mt-10 space-y-6 before:absolute before:top-2 before:bottom-2 before:left-5 before:hidden before:w-0.5 before:bg-slate-200 sm:before:block dark:before:bg-slate-800">
              {sorted.map((item, idx) => {
                const logoUrl = getOptimizedImageUrl(item.logo, { width: 128 });
                return (
                  <m.article
                    key={item._id || idx}
                    initial={prefersReducedMotion ? false : { opacity: 0.85, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.12) }}
                    className="relative sm:pl-14"
                  >
                    <div className="hidden sm:flex absolute top-6 left-0 h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-500/30 bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400">
                      <GraduationCap className="h-5 w-5" />
                    </div>

                    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all hover:border-indigo-300/70 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-500/40">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          {logoUrl && (
                            <img
                              src={logoUrl}
                              alt={`${item.institution} logo`}
                              loading="lazy"
                              decoding="async"
                              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-contain p-1 dark:border-slate-700"
                            />
                          )}
                          <div>
                            <h3 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                              {item.degree}
                            </h3>
                            <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                              {item.institution}
                              {item.university ? ` • ${item.university}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <Calendar className="h-3.5 w-3.5" />
                            {item.startYear} – {item.endYear || 'Present'}
                          </span>
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                              item.status === 'Completed'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                            }`}
                          >
                            {item.status || 'Pursuing'}
                          </span>
                        </div>
                      </div>

                      {item.description && (
                        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </m.article>
                );
              })}
            </div>
          )}
        </m.div>
      </div>
    </section>
  );
}
