import React, { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Github,
  Globe,
  Lightbulb,
  Wrench,
  X,
} from 'lucide-react';
import { BlueprintArtwork } from './BlueprintArtwork.jsx';

export function ProjectDetailModal({
  project,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  githubUrl,
}) {
  useEffect(() => {
    if (!project) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, hasPrev, hasNext, onPrev, onNext, onClose]);

  if (!project) return null;

  const showGithubIcon = project.showGithubIcon !== false;
  const resolvedGithubUrl = (project.githubUrl || githubUrl || '').trim();
  const hasGithubLink = showGithubIcon && Boolean(resolvedGithubUrl);

  const showDeployIcon = Boolean(project.showDeployIcon);
  const resolvedDeployUrl = (project.deployUrl || '').trim();
  const hasDeployLink = showDeployIcon && Boolean(resolvedDeployUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            {project.category && (
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-blue-700">
                {project.category}
              </span>
            )}
            <span className="font-mono text-xs text-slate-500">
              {project.timeline}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="relative aspect-video w-full overflow-hidden border-b border-slate-200 bg-slate-100">
            {project.imageUrl ? (
              <img
                src={project.imageUrl}
                alt={project.imageAlt || project.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <BlueprintArtwork kind={project.blueprintKind} title={project.title} />
            )}

            {(hasGithubLink || hasDeployLink) && (
              <div className="absolute right-3.5 bottom-3.5 flex flex-wrap items-center gap-2">
                {hasGithubLink && (
                  <a
                    href={resolvedGithubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open GitHub Repository"
                    title="Open GitHub Repository"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-900 shadow-lg backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-slate-900 hover:text-white"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                )}

                {hasDeployLink && (
                  <a
                    href={resolvedDeployUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open Deployment Link"
                    title="Open Live Deployment"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/50 bg-blue-600/95 px-3 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-blue-700"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Live Link</span>
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div>
              <h3 className="font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
                {project.title}
              </h3>

              {project.tags?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-blue-700">
                  <Lightbulb className="h-4 w-4" />
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                    Overview
                  </h4>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.overview}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-indigo-700">
                  <Cpu className="h-4 w-4" />
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                    Related Theory &amp; Engineering Principles
                  </h4>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.theory}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Wrench className="h-4 w-4" />
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                    Practical Use
                  </h4>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.practicalUse}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={onPrev}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={onNext}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasDeployLink && (
              <a
                href={resolvedDeployUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Globe className="h-3.5 w-3.5" />
                Live Link
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {hasGithubLink && (
              <a
                href={resolvedGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
              >
                <Github className="h-3.5 w-3.5" />
                View on GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
