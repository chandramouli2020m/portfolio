import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Layers,
  LogOut,
  PlusCircle,
  Save,
  Table2,
  User,
} from 'lucide-react';
import {
  authApi,
  fetchPortfolio,
  loadCachedPortfolio,
  publishPortfolio,
} from '../lib/portfolioStore.js';
import { AdminGate } from '../components/admin/AdminGate.jsx';
import { ProfileEditor } from '../components/admin/ProfileEditor.jsx';
import { ProjectsEditor } from '../components/admin/ProjectsEditor.jsx';
import {
  EducationAndCourseworkEditor,
  SectionsAndCustomEditor,
  TechnicalStackEditor,
} from '../components/admin/StackAndEduEditor.jsx';
import { SmartAddModal } from '../components/admin/SmartAddModal.jsx';

const TABS = [
  { id: 'profile', label: 'Profile & Hero', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'stack', label: 'Technical Stack', icon: Table2 },
  { id: 'education', label: 'Education & Coursework', icon: GraduationCap },
  { id: 'sections', label: 'Sections & Custom', icon: Layers },
];

export default function AdminPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [draft, setDraft] = useState(() => loadCachedPortfolio());
  const [activeTab, setActiveTab] = useState('profile');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [smartAddOpen, setSmartAddOpen] = useState(false);
  const [smartAddTarget, setSmartAddTarget] = useState('projects');

  useEffect(() => {
    let active = true;
    authApi
      .getSession()
      .then((res) => {
        if (!active) return;
        setAuthenticated(Boolean(res?.authenticated));
        setCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
        setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    fetchPortfolio().then((fresh) => {
      if (active && fresh) {
        setDraft(fresh);
        setDirty(false);
      }
    });
    return () => {
      active = false;
    };
  }, [authenticated]);

  function updateDraft(nextDraft) {
    setDraft(nextDraft);
    setDirty(true);
    setStatusMessage('');
    setErrorMessage('');
  }

  function openSmartAdd(target = 'projects') {
    setSmartAddTarget(target);
    setSmartAddOpen(true);
  }

  async function handlePublish() {
    setSaving(true);
    setStatusMessage('');
    setErrorMessage('');
    try {
      const saved = await publishPortfolio(draft);
      setDraft(saved);
      setDirty(false);
      setStatusMessage('Changes saved & published to live portfolio.');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to publish changes.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await authApi.logout().catch(() => {});
    setAuthenticated(false);
    setDirty(false);
    setStatusMessage('');
    setErrorMessage('');
  }

  if (checkingSession) {
    return <div className="min-h-screen bg-canvas" />;
  }

  if (!authenticated) {
    return <AdminGate onAuthenticated={() => setAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 font-display text-xs font-bold text-white">
              CM
            </span>
            <div>
              <h1 className="font-display text-sm font-bold text-ink">
                Portfolio CMS Dashboard
              </h1>
              <p className="font-mono text-[11px] text-muted">
                {dirty ? 'Unsaved draft changes' : 'All changes synced'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openSmartAdd('projects')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blueprint hover:bg-blue-100"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Choose Where to Add
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Publishing...' : 'Save & Publish Changes'}
            </button>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-ink hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Site (/)
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto border-t border-line px-4 sm:px-6 lg:px-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-blueprint text-blueprint'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {statusMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {activeTab === 'profile' && (
          <ProfileEditor
            profile={draft.profile}
            onChange={(profile) => updateDraft({ ...draft, profile })}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsEditor
            projects={draft.projects || []}
            sectionTitle={
              draft.sectionTitles?.projects ||
              'Projects & Hackathon Initiatives'
            }
            onTitleChange={(projectsTitle) =>
              updateDraft({
                ...draft,
                sectionTitles: {
                  ...draft.sectionTitles,
                  projects: projectsTitle,
                },
              })
            }
            onChange={(projects) => updateDraft({ ...draft, projects })}
            onOpenSmartAdd={() => openSmartAdd('projects')}
          />
        )}

        {activeTab === 'stack' && (
          <TechnicalStackEditor
            rows={draft.technicalStack || []}
            sectionTitle={
              draft.sectionTitles?.technicalStack || 'Technical Stack'
            }
            onTitleChange={(technicalStackTitle) =>
              updateDraft({
                ...draft,
                sectionTitles: {
                  ...draft.sectionTitles,
                  technicalStack: technicalStackTitle,
                },
              })
            }
            onChange={(technicalStack) =>
              updateDraft({ ...draft, technicalStack })
            }
            onOpenSmartAdd={() => openSmartAdd('technical-stack')}
          />
        )}

        {activeTab === 'education' && (
          <EducationAndCourseworkEditor
            education={draft.education || []}
            courseworkGroups={draft.courseworkGroups || []}
            educationTitle={draft.sectionTitles?.education || 'Education'}
            courseworkTitle={
              draft.sectionTitles?.coursework ||
              'Verified Coursework & Certifications'
            }
            onEducationTitleChange={(educationTitle) =>
              updateDraft({
                ...draft,
                sectionTitles: {
                  ...draft.sectionTitles,
                  education: educationTitle,
                },
              })
            }
            onCourseworkTitleChange={(courseworkTitle) =>
              updateDraft({
                ...draft,
                sectionTitles: {
                  ...draft.sectionTitles,
                  coursework: courseworkTitle,
                },
              })
            }
            onEducationChange={(education) =>
              updateDraft({ ...draft, education })
            }
            onCourseworkChange={(courseworkGroups) =>
              updateDraft({ ...draft, courseworkGroups })
            }
            onOpenSmartAdd={openSmartAdd}
          />
        )}

        {activeTab === 'sections' && (
          <SectionsAndCustomEditor
            data={draft}
            onChange={updateDraft}
            onOpenSmartAdd={openSmartAdd}
          />
        )}
      </main>

      <SmartAddModal
        open={smartAddOpen}
        initialTarget={smartAddTarget}
        data={draft}
        onClose={() => setSmartAddOpen(false)}
        onCommit={updateDraft}
      />
    </div>
  );
}
