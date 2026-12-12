import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Lightbulb, Target, UserCheck } from 'lucide-react';

export default function About({ about }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="about" className="border-t border-slate-200/70 py-16 sm:py-20 dark:border-slate-800/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            About Me
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {about?.heading || 'About My Journey'}
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {about?.description}
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Career Objective
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {about?.objective}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <Compass className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Learning Journey
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {about?.learningJourney}
              </p>
            </div>
          </div>

          {Array.isArray(about?.interests) && about.interests.length > 0 && (
            <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center gap-2.5">
                <Lightbulb className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Focus Areas &amp; Interests
                </h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {about.interests.map((interest, idx) => (
                  <span
                    key={`${interest}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-1.5 text-sm font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
