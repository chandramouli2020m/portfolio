import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchPortfolio,
  loadCachedPortfolio,
  subscribePortfolioUpdates,
} from '../lib/portfolioStore.js';
import { BlueprintArtwork } from '../components/BlueprintArtwork.jsx';
import { InteractiveSocialBar } from '../components/InteractiveIcons.jsx';
import { ProjectDetailModal } from '../components/ProjectDetailModal.jsx';

const PROJECT_FILTERS = [
  'All',
  'Systems & Algorithms',
  'Web & Security',
  'CAD & Research',
];

export default function PublicPortfolio() {
  const [data, setData] = useState(() => loadCachedPortfolio());
  const [projectFilter, setProjectFilter] = useState('All');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    let active = true;
    fetchPortfolio().then((fresh) => {
      if (active && fresh) setData(fresh);
    });
    const unsubscribe = subscribePortfolioUpdates((updated) => {
      if (active && updated) setData(updated);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function copyText(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      setCopiedField(key);
      setTimeout(() => setCopiedField(''), 2000);
    }
  }

  const {
    profile,
    sectionTitles,
    sectionOrder = ['education', 'coursework', 'projects', 'technical-stack'],
    technicalStack = [],
    projects = [],
    education = [],
    courseworkGroups = [],
    customSections = [],
  } = data;

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All') return projects;
    return projects.filter((p) => p.category === projectFilter);
  }, [projects, projectFilter]);

  const selectedIndex = useMemo(
    () => filteredProjects.findIndex((p) => p.id === selectedProjectId),
    [filteredProjects, selectedProjectId]
  );
  const selectedProject =
    selectedIndex >= 0 ? filteredProjects[selectedIndex] : null;

  const customSectionMap = useMemo(() => {
    const map = new Map();
    for (const sec of customSections) {
      map.set(sec.id, sec);
    }
    return map;
  }, [customSections]);

  const orderedSections = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const id of sectionOrder) {
      if (seen.has(id)) continue;
      seen.add(id);
      if (id === 'education') {
        list.push({
          id,
          navLabel: 'Education',
          title: sectionTitles?.education || 'Education',
        });
      } else if (id === 'coursework') {
        list.push({
          id,
          navLabel: 'Coursework',
          title:
            sectionTitles?.coursework ||
            'Verified Coursework & Certifications',
        });
      } else if (id === 'projects') {
        list.push({
          id,
          navLabel: 'Projects',
          title: sectionTitles?.projects || 'Projects & Hackathon Initiatives',
        });
      } else if (id === 'technical-stack') {
        list.push({
          id,
          navLabel: 'Technical Stack',
          title: sectionTitles?.technicalStack || 'Technical Stack',
        });
      } else if (customSectionMap.has(id)) {
        const cs = customSectionMap.get(id);
        list.push({ id, navLabel: cs.title, title: cs.title });
      }
    }
    for (const sec of customSections) {
      if (!seen.has(sec.id)) {
        list.push({ id: sec.id, navLabel: sec.title, title: sec.title });
      }
    }
    return list;
  }, [sectionOrder, sectionTitles, customSectionMap, customSections]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex items-center gap-3 transition-opacity hover:opacity-85"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 font-display text-sm font-bold tracking-tight text-white shadow-sm">
              CM
            </span>
            <div className="hidden sm:block">
              <p className="font-display text-sm font-bold leading-tight text-slate-900">
                {profile.name}
              </p>
              <p className="text-xs text-slate-500">
                CSE · Alliance University
              </p>
            </div>
          </a>

          <nav
            aria-label="Portfolio sections"
            className="flex items-center gap-5 overflow-x-auto text-xs font-semibold text-slate-600 sm:text-sm"
          >
            <a
              href="#top"
              className="whitespace-nowrap transition-colors hover:text-blue-600"
            >
              Who I Am
            </a>
            <a
              href="#about-me"
              className="whitespace-nowrap transition-colors hover:text-blue-600"
            >
              About Me
            </a>
            {orderedSections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="whitespace-nowrap transition-colors hover:text-blue-600"
              >
                {sec.navLabel}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex">
            <InteractiveSocialBar
              githubUrl={profile.githubUrl}
              linkedinUrl={profile.linkedinUrl}
              email={profile.personalEmail}
              compact
            />
          </div>
        </div>
      </header>

      <section
        id="top"
        className="bg-modern-hero scroll-mt-20 border-b border-slate-200/80"
      >
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-blue-200 bg-white px-3.5 py-1 font-mono text-xs font-semibold text-blue-700 shadow-xs">
              Who I Am
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-xs">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              {profile.location}
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            {profile.name}
          </h1>

          <div className="mt-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              What I Am
            </span>
            <p className="mt-1 font-display text-xl font-semibold leading-snug text-blue-600 sm:text-2xl">
              {profile.headline}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {profile.personalEmail && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs transition-all hover:border-blue-300 hover:shadow-sm">
                <a
                  href={`mailto:${profile.personalEmail}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Personal Email
                    </p>
                    <p className="truncate text-sm font-medium text-slate-900">
                      {profile.personalEmail}
                    </p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => copyText('personal', profile.personalEmail)}
                  aria-label="Copy Personal Email"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-blue-300 hover:text-blue-600"
                >
                  {copiedField === 'personal' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            )}

            {profile.academicEmail && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs transition-all hover:border-blue-300 hover:shadow-sm">
                <a
                  href={`mailto:${profile.academicEmail}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Academic Email
                    </p>
                    <p className="truncate text-sm font-medium text-slate-900">
                      {profile.academicEmail}
                    </p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => copyText('academic', profile.academicEmail)}
                  aria-label="Copy Academic Email"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-blue-300 hover:text-blue-600"
                >
                  {copiedField === 'academic' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            )}

            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
                    <Github className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      GitHub
                    </p>
                    <p className="truncate text-sm font-medium text-slate-900">
                      {profile.githubUrl.replace(/^https?:\/\//, '')}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
              </a>
            )}

            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Linkedin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      LinkedIn
                    </p>
                    <p className="truncate text-sm font-medium text-slate-900">
                      chandra-mouli-k-a-680942357
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
              </a>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#about-me"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 hover:shadow-sm"
            >
              <span>About Me</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="#projects"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
            >
              <span>Explore Projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <Link
              to="/resume"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md"
            >
              <FileText className="h-4 w-4" />
              <span>View Resume</span>
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-20 px-4 py-14 sm:px-6 lg:px-8">
        <section id="about-me" className="scroll-mt-24">
          <SectionHeader number="01" title="About Me" />
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
              {profile.summary}
            </p>
          </div>
        </section>

        {orderedSections.map((sec, idx) => {
          const numLabel = String(idx + 2).padStart(2, '0');

          if (sec.id === 'education') {
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-24">
                <SectionHeader
                  number={numLabel}
                  title={sectionTitles?.education || 'Education'}
                />

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {education.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <GraduationCap className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-700">
                          {edu.period}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-600">
                        {edu.institution}
                      </p>
                      {edu.details && (
                        <p className="mt-3 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 font-mono text-xs font-medium text-blue-900">
                          {edu.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec.id === 'coursework') {
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-24">
                <SectionHeader
                  number={numLabel}
                  title={
                    sectionTitles?.coursework ||
                    'Verified Coursework & Certifications'
                  }
                />

                <div className="mt-6 space-y-5">
                  {courseworkGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                        <BookOpen className="h-4 w-4 text-blue-600" />
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {group.title}
                        </h3>
                      </div>
                      <div className="mt-4 divide-y divide-slate-100">
                        {group.items.map((item) => (
                          <div
                            key={item.id}
                            className="py-3.5 first:pt-0 last:pb-0"
                          >
                            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                              <p className="font-semibold text-slate-900">
                                {item.title}
                              </p>
                              <p className="font-mono text-xs text-blue-700">
                                {item.provider}
                              </p>
                            </div>
                            {item.summary && (
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {item.summary}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec.id === 'projects') {
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-24">
                <SectionHeader
                  number={numLabel}
                  title={
                    sectionTitles?.projects || 'Projects & Hackathon Initiatives'
                  }
                  subtitle="Scroll through the project titles below and click any project card to view what it is, its engineering theory, and its practical use."
                />

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {PROJECT_FILTERS.map((cat) => {
                    const active = projectFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setProjectFilter(cat)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {filteredProjects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/70 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    >
                      <div className="relative aspect-video w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                        {project.imageUrl ? (
                          <img
                            src={project.imageUrl}
                            alt={project.imageAlt || project.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <BlueprintArtwork
                            kind={project.blueprintKind}
                            title={project.title}
                          />
                        )}
                        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-700 shadow-xs backdrop-blur-sm">
                          {project.timeline}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          {project.category && (
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                              {project.category}
                            </p>
                          )}
                          <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-700">
                            {project.title}
                          </h3>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                          <span className="text-xs font-semibold text-blue-600">
                            View project details
                          </span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition-transform duration-200 group-hover:translate-x-1 group-hover:bg-blue-600 group-hover:text-white">
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          }

          if (sec.id === 'technical-stack') {
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-24">
                <SectionHeader
                  number={numLabel}
                  title={sectionTitles?.technicalStack || 'Technical Stack'}
                />

                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <th className="w-56 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Category
                          </th>
                          <th className="px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Technologies &amp; Tools
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {technicalStack.map((row) => (
                          <tr
                            key={row.id}
                            className="transition-colors hover:bg-slate-50/70"
                          >
                            <td className="px-6 py-4 align-top font-display text-sm font-bold text-slate-900">
                              {row.category}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-2">
                                {row.items.map((tech, tIdx) => (
                                  <span
                                    key={`${row.id}-${tIdx}`}
                                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-800"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            );
          }

          const customSec = customSectionMap.get(sec.id);
          if (!customSec) return null;

          return (
            <section
              key={customSec.id}
              id={customSec.id}
              className="scroll-mt-24"
            >
              <SectionHeader number={numLabel} title={customSec.title} />
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                {customSec.items.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <Layers className="h-4 w-4 shrink-0 text-blue-600" />
                    </div>
                    {item.subtitle && (
                      <p className="mt-1 font-mono text-xs text-blue-600">
                        {item.subtitle}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </main>

      <ProjectDetailModal
        project={selectedProject}
        githubUrl={profile.githubUrl}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredProjects.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedProjectId(filteredProjects[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex < filteredProjects.length - 1) {
            setSelectedProjectId(filteredProjects[selectedIndex + 1].id);
          }
        }}
        onClose={() => setSelectedProjectId(null)}
      />

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">
              {profile.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {profile.location} · {profile.personalEmail}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <InteractiveSocialBar
              githubUrl={profile.githubUrl}
              linkedinUrl={profile.linkedinUrl}
              email={profile.personalEmail}
              compact
            />
            <Link
              to="/resume"
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeader({ number, title, subtitle }) {
  return (
    <div className="border-b border-slate-200 pb-4">
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700">
          {number}
        </span>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{subtitle}</p>
      )}
    </div>
  );
}
