import { motion, useReducedMotion } from 'framer-motion';
import { getSkillIconComponent } from '../../utils/iconMap';

export default function Skills({ skills = [] }) {
  const prefersReducedMotion = useReducedMotion();
  const sorted = [...skills].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const grouped = sorted.reduce((acc, skill) => {
    const cat = skill.category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const categories = Object.keys(grouped);

  return (
    <section id="skills" className="border-t border-slate-200/70 py-16 sm:py-20 dark:border-slate-800/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            Capabilities &amp; Tools
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Skills
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
            Tools and technologies I work with across data analytics, business reporting, and web development.
          </p>

          {categories.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              Skills can be added and organized from the Admin Dashboard.
            </p>
          ) : (
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {categories.map((category) => (
                <div
                  key={category}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {category}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {grouped[category].length}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {grouped[category].map((skill) => {
                      const Icon = getSkillIconComponent(skill.icon);
                      return (
                        <div
                          key={skill._id || skill.name}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 transition-all hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800/80"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                              <Icon className="h-4.5 w-4.5" />
                            </div>
                            <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {skill.name}
                            </span>
                          </div>
                          {skill.proficiency && (
                            <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700">
                              {skill.proficiency}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
