import { m, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, FolderGit2, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getOptimizedImageUrl } from '../../services/api';
import { isValidSafeHttpUrl } from '../../utils/iconMap';
import { GitHubIcon } from '../common/SocialIcons';
import ProjectModal from './ProjectModal';

export default function Projects({ projects = [], isSyncing = false }) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeProject, setActiveProject] = useState(null);

  const sorted = useMemo(
    () =>
      [...projects].sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) {
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        }
        return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      }),
    [projects]
  );

  const categories = useMemo(() => {
    const unique = new Set(sorted.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [sorted]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return sorted;
    return sorted.filter((p) => p.category === selectedCategory);
  }, [sorted, selectedCategory]);

  return (
    <section id="projects" className="border-t border-slate-200/70 py-16 sm:py-20 dark:border-slate-800/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0.85, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
                Selected Work
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Projects
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
                Analytics case studies, dashboards, and web applications built to solve real problems.
              </p>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-indigo-500/40'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            isSyncing ? (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="aspect-video w-full rounded-xl bg-slate-200/70 dark:bg-slate-800" />
                    <div className="mt-4 h-4 w-2/3 rounded bg-slate-200/70 dark:bg-slate-800" />
                    <div className="mt-2 h-3 w-full rounded bg-slate-200/50 dark:bg-slate-800/70" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">
                No projects in this category yet. Add projects from the Admin Dashboard.
              </p>
            )
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, idx) => {
                const imageUrl = getOptimizedImageUrl(project.image?.url, { width: 800 });
                const hasGithub = isValidSafeHttpUrl(project.githubUrl);
                const hasLive = isValidSafeHttpUrl(project.liveUrl);

                return (
                  <m.article
                    key={project._id || project.slug || idx}
                    initial={prefersReducedMotion ? false : { opacity: 0.85, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.12) }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300/80 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/75 dark:hover:border-indigo-500/40"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-indigo-50 via-slate-100 to-blue-50 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950/60">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-indigo-500/60 dark:text-indigo-400/60">
                          <FolderGit2 className="h-12 w-12" />
                        </div>
                      )}

                      {project.featured && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
                          <Star className="h-3 w-3 fill-amber-300" />
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      {project.category && (
                        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          {project.category}
                        </span>
                      )}

                      <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                        {project.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {project.shortDescription}
                      </p>

                      {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, 4).map((tech, tIdx) => (
                            <span
                              key={`${tech}-${tIdx}`}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies.length > 4 && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              +{project.technologies.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-500 cursor-pointer dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          View Details
                          <ArrowUpRight className="h-4 w-4" />
                        </button>

                        <div className="flex items-center gap-2">
                          {hasGithub && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} GitHub repository`}
                              title="GitHub Repository"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500/40"
                            >
                              <GitHubIcon className="h-4 w-4" />
                            </a>
                          )}
                          {hasLive && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} live demo`}
                              title="Live Demo"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500/40"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </m.article>
                );
              })}
            </div>
          )}
        </m.div>
      </div>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
