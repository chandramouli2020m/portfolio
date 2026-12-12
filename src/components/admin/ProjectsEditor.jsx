import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { uploadImageFile } from '../../lib/portfolioStore.js';
import { BlueprintArtwork } from '../BlueprintArtwork.jsx';
import { ConfirmDeleteModal, ModalShell } from './ConfirmModal.jsx';

function moveItem(arr, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function ProjectsEditor({
  projects,
  sectionTitle,
  onTitleChange,
  onChange,
  onOpenSmartAdd,
}) {
  const [editing, setEditing] = useState(null);
  const [tagsInput, setTagsInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const quickFileRef = useRef(null);
  const quickTargetId = useRef(null);
  const modalFileRef = useRef(null);

  function openEdit(project) {
    setEditing({ ...project });
    setTagsInput((project.tags || []).join(', '));
    setUploadError('');
  }

  function saveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    const updatedProject = {
      ...editing,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    onChange(
      projects.map((p) => (p.id === updatedProject.id ? updatedProject : p))
    );
    setEditing(null);
  }

  async function handleQuickImageUpload(e) {
    const file = e.target.files?.[0];
    const targetId = quickTargetId.current;
    if (!file || !targetId) return;
    setUploadingId(targetId);
    setUploadError('');
    try {
      const url = await uploadImageFile(file);
      onChange(
        projects.map((p) => (p.id === targetId ? { ...p, imageUrl: url } : p))
      );
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  }

  async function handleModalImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingId('modal');
    setUploadError('');
    try {
      const url = await uploadImageFile(file);
      setEditing((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex-1">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-muted">
            Section Heading
          </label>
          <input
            type="text"
            value={sectionTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            className="mt-1 w-full max-w-md rounded-lg border border-line px-3 py-1.5 font-display text-sm font-bold text-ink outline-none focus:border-blueprint"
          />
        </div>
        <button
          type="button"
          onClick={onOpenSmartAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Project (Choose Placement)
        </button>
      </div>

      {uploadError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
          {uploadError}
        </p>
      )}

      <input
        ref={quickFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleQuickImageUpload}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {projects.map((proj, index) => (
          <div
            key={proj.id}
            className="flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm"
          >
            <div className="relative aspect-video w-full overflow-hidden border-b border-line bg-slate-950">
              {proj.imageUrl ? (
                <img
                  src={proj.imageUrl}
                  alt={proj.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <BlueprintArtwork kind={proj.blueprintKind} title={proj.title} />
              )}
              <div className="absolute right-2.5 bottom-2.5 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    quickTargetId.current = proj.id;
                    quickFileRef.current?.click();
                  }}
                  disabled={uploadingId === proj.id}
                  className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-slate-900/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs hover:bg-slate-900"
                >
                  <ImagePlus className="h-3 w-3" />
                  {uploadingId === proj.id ? 'Uploading...' : 'Swap 16:9 Image'}
                </button>
                {proj.imageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        projects.map((p) =>
                          p.id === proj.id ? { ...p, imageUrl: '' } : p
                        )
                      )
                    }
                    className="rounded-md border border-white/20 bg-slate-900/85 px-2 py-1 text-[11px] font-medium text-red-300 backdrop-blur-xs hover:bg-slate-900"
                  >
                    Use Schematic
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-medium text-blueprint">
                    {proj.timeline}
                  </p>
                  <h4 className="mt-0.5 font-display text-base font-bold text-ink">
                    {proj.title}
                  </h4>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveItem(projects, index, -1))}
                    title="Move Up"
                    className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 hover:text-ink disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === projects.length - 1}
                    onClick={() => onChange(moveItem(projects, index, 1))}
                    title="Move Down"
                    className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 hover:text-ink disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(proj)}
                    title="Edit Project"
                    className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 hover:text-blueprint"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    title="Delete Project"
                    className="rounded-md border border-line p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-2 line-clamp-2 text-xs text-muted">
                {proj.overview}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                    proj.showGithubIcon !== false
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  GitHub Icon: {proj.showGithubIcon !== false ? 'On' : 'Disabled'}
                </span>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                    proj.showDeployIcon && proj.deployUrl
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  Deploy Link:{' '}
                  {proj.showDeployIcon && proj.deployUrl ? 'On' : 'Off'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ModalShell
        open={Boolean(editing)}
        title="Edit Project Case Study"
        onClose={() => setEditing(null)}
        maxWidth="max-w-2xl"
      >
        {editing && (
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Project Title
                </label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  required
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Timeline
                </label>
                <input
                  type="text"
                  value={editing.timeline}
                  onChange={(e) =>
                    setEditing({ ...editing, timeline: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Category
                </label>
                <input
                  type="text"
                  value={editing.category || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  placeholder="Systems & Algorithms / Web & Security / CAD & Research"
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                16:9 Image URL or Upload
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={editing.imageUrl || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, imageUrl: e.target.value })
                  }
                  placeholder="Leave blank for architectural schematic"
                  className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
                <input
                  ref={modalFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleModalImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => modalFileRef.current?.click()}
                  disabled={uploadingId === 'modal'}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-slate-50 px-3 py-2 text-xs font-medium text-ink hover:bg-slate-100"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingId === 'modal' ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={editing.githubUrl ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, githubUrl: e.target.value })
                  }
                  placeholder="https://github.com/chandramouli2020m/..."
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={editing.showGithubIcon !== false}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        showGithubIcon: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-line accent-blueprint"
                  />
                  <span>Show GitHub icon on project picture</span>
                </label>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Deployment / Live URL
                </label>
                <input
                  type="url"
                  value={editing.deployUrl ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, deployUrl: e.target.value })
                  }
                  placeholder="https://your-deployment.vercel.app"
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.showDeployIcon)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        showDeployIcon: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-line accent-blueprint"
                  />
                  <span>Show Deployment link icon on picture</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Overview
              </label>
              <textarea
                rows={3}
                value={editing.overview}
                onChange={(e) =>
                  setEditing({ ...editing, overview: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Related Theory &amp; Engineering Principles
              </label>
              <textarea
                rows={3}
                value={editing.theory}
                onChange={(e) =>
                  setEditing({ ...editing, theory: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Practical Use
              </label>
              <textarea
                rows={3}
                value={editing.practicalUse}
                onChange={(e) =>
                  setEditing({ ...editing, practicalUse: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>

            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.title || 'this project'}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onChange(projects.filter((p) => p.id !== deleteTarget.id));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
