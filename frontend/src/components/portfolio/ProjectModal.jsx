import { ExternalLink, FolderGit2, X } from 'lucide-react';
import { useEffect } from 'react';
import { getOptimizedImageUrl } from '../../services/api';
import { isValidSafeHttpUrl } from '../../utils/iconMap';
import { GitHubIcon } from '../common/SocialIcons';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  const imageUrl = getOptimizedImageUrl(project.image?.url, { width: 1000 });
  const hasGithub = isValidSafeHttpUrl(project.githubUrl);
  const hasLive = isValidSafeHttpUrl(project.liveUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="mb-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-indigo-50 via-slate-50 to-blue-50 dark:border-slate-800 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950/50">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={project.title}
              decoding="async"
              className="max-h-72 w-full object-cover"
            />
          ) : (
            <div className="flex h-44 items-center justify-center text-indigo-500/70 dark:text-indigo-400/70">
              <FolderGit2 className="h-14 w-14" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {project.category && (
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {project.category}
            </span>
          )}
          {project.featured && (
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              Featured
            </span>
          )}
        </div>

        <h3
          id="project-modal-title"
          className="mt-3 text-2xl font-bold text-slate-900 dark:text-white"
        >
          {project.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {project.description || project.shortDescription}
        </p>

        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
          <div className="mt-6">
            <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Technologies Used
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.technologies.map((tech, idx) => (
                <span
                  key={`${tech}-${idx}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {(hasGithub || hasLive) && (
          <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            {hasGithub && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-indigo-500/50"
              >
                <GitHubIcon className="h-4 w-4" />
                Source Code
              </a>
            )}
            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-500 hover:to-blue-500"
              >
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
