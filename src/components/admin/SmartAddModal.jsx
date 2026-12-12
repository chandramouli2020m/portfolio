import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { uploadImageFile } from '../../lib/portfolioStore.js';
import { ModalShell } from './ConfirmModal.jsx';

export function insertAtPlacement(list, newItem, placement) {
  const arr = [...list];
  if (placement === 'top') {
    arr.unshift(newItem);
    return arr;
  }
  if (placement && placement.startsWith('after:')) {
    const targetId = placement.slice('after:'.length);
    const idx = arr.findIndex((item) => item.id === targetId);
    if (idx !== -1) {
      arr.splice(idx + 1, 0, newItem);
      return arr;
    }
  }
  arr.push(newItem);
  return arr;
}

export function SmartAddModal({
  open,
  initialTarget = 'projects',
  data,
  onClose,
  onCommit,
}) {
  const [target, setTarget] = useState(initialTarget);
  const [placement, setPlacement] = useState('bottom');
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionLayout, setNewSectionLayout] = useState('cards');
  const [newSectionPosition, setNewSectionPosition] = useState('bottom');
  const [newCourseworkGroupTitle, setNewCourseworkGroupTitle] = useState('');

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [timeline, setTimeline] = useState('');
  const [category, setCategory] = useState('Systems & Algorithms');
  const [tagsText, setTagsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [blueprintKind, setBlueprintKind] = useState('architecture');
  const [githubUrl, setGithubUrl] = useState('https://github.com/chandramouli2020m');
  const [showGithubIcon, setShowGithubIcon] = useState(true);
  const [deployUrl, setDeployUrl] = useState('');
  const [showDeployIcon, setShowDeployIcon] = useState(false);
  const [overview, setOverview] = useState('');
  const [theory, setTheory] = useState('');
  const [practicalUse, setPracticalUse] = useState('');
  const [institution, setInstitution] = useState('');
  const [details, setDetails] = useState('');
  const [provider, setProvider] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTarget(initialTarget || 'projects');
      setPlacement('bottom');
      setNewSectionTitle('');
      setNewSectionLayout('cards');
      setNewSectionPosition('bottom');
      setNewCourseworkGroupTitle('');
      setTitle('');
      setSubtitle('');
      setTimeline('');
      setCategory('Systems & Algorithms');
      setTagsText('');
      setImageUrl('');
      setBlueprintKind('architecture');
      setGithubUrl(data?.profile?.githubUrl || 'https://github.com/chandramouli2020m');
      setShowGithubIcon(true);
      setDeployUrl('');
      setShowDeployIcon(false);
      setOverview('');
      setTheory('');
      setPracticalUse('');
      setInstitution('');
      setDetails('');
      setProvider('');
      setDescription('');
      setError('');
    }
  }, [open, initialTarget, data]);

  const existingItems = useMemo(() => {
    if (target === 'projects') {
      return (data.projects || []).map((p) => ({ id: p.id, label: p.title }));
    }
    if (target === 'technical-stack') {
      return (data.technicalStack || []).map((r) => ({
        id: r.id,
        label: r.category,
      }));
    }
    if (target === 'education') {
      return (data.education || []).map((e) => ({ id: e.id, label: e.degree }));
    }
    if (target.startsWith('coursework:')) {
      const gid = target.slice('coursework:'.length);
      const grp = (data.courseworkGroups || []).find((g) => g.id === gid);
      return (grp?.items || []).map((i) => ({ id: i.id, label: i.title }));
    }
    if (target.startsWith('custom:')) {
      const sid = target.slice('custom:'.length);
      const sec = (data.customSections || []).find((s) => s.id === sid);
      return (sec?.items || []).map((i) => ({ id: i.id, label: i.title }));
    }
    return [];
  }, [target, data]);

  useEffect(() => {
    setPlacement('bottom');
  }, [target]);

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImageUrl(url);
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function parseTags(str) {
    return str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (target === 'projects') {
      if (!title.trim()) return setError('Project title is required.');
      const newProj = {
        id: `proj-${uid}`,
        title: title.trim(),
        timeline: timeline.trim(),
        category: category.trim(),
        imageUrl: imageUrl.trim(),
        imageAlt: title.trim(),
        blueprintKind,
        githubUrl: githubUrl.trim(),
        showGithubIcon,
        deployUrl: deployUrl.trim(),
        showDeployIcon,
        tags: parseTags(tagsText),
        overview: overview.trim(),
        theory: theory.trim(),
        practicalUse: practicalUse.trim(),
      };
      onCommit({
        ...data,
        projects: insertAtPlacement(data.projects || [], newProj, placement),
      });
      onClose();
      return;
    }

    if (target === 'technical-stack') {
      if (!title.trim()) return setError('Category name is required.');
      const newRow = {
        id: `stack-${uid}`,
        category: title.trim(),
        items: parseTags(tagsText),
      };
      onCommit({
        ...data,
        technicalStack: insertAtPlacement(
          data.technicalStack || [],
          newRow,
          placement
        ),
      });
      onClose();
      return;
    }

    if (target === 'education') {
      if (!title.trim()) return setError('Degree / Program is required.');
      const newEdu = {
        id: `edu-${uid}`,
        degree: title.trim(),
        institution: institution.trim(),
        period: timeline.trim(),
        details: details.trim(),
      };
      onCommit({
        ...data,
        education: insertAtPlacement(data.education || [], newEdu, placement),
      });
      onClose();
      return;
    }

    if (target === 'coursework-new-group') {
      if (!newCourseworkGroupTitle.trim() || !title.trim()) {
        return setError('Group title and first coursework item title are required.');
      }
      const newGroup = {
        id: `cw-group-${uid}`,
        title: newCourseworkGroupTitle.trim(),
        items: [
          {
            id: `cw-${uid}`,
            title: title.trim(),
            provider: provider.trim(),
            summary: description.trim(),
          },
        ],
      };
      onCommit({
        ...data,
        courseworkGroups: [...(data.courseworkGroups || []), newGroup],
      });
      onClose();
      return;
    }

    if (target.startsWith('coursework:')) {
      if (!title.trim()) return setError('Course title is required.');
      const gid = target.slice('coursework:'.length);
      const newItem = {
        id: `cw-${uid}`,
        title: title.trim(),
        provider: provider.trim(),
        summary: description.trim(),
      };
      const updatedGroups = (data.courseworkGroups || []).map((g) =>
        g.id === gid
          ? { ...g, items: insertAtPlacement(g.items || [], newItem, placement) }
          : g
      );
      onCommit({ ...data, courseworkGroups: updatedGroups });
      onClose();
      return;
    }

    if (target === 'new-custom-section') {
      if (!newSectionTitle.trim() || !title.trim()) {
        return setError('Custom section title and first item title are required.');
      }
      const newSectionId = `custom-${uid}`;
      const newSec = {
        id: newSectionId,
        title: newSectionTitle.trim(),
        layout: newSectionLayout,
        items: [
          {
            id: `custom-item-${uid}`,
            title: title.trim(),
            subtitle: subtitle.trim(),
            description: description.trim(),
            tags: parseTags(tagsText),
          },
        ],
      };
      const currentOrder = [...(data.sectionOrder || ['education', 'coursework', 'projects', 'technical-stack'])];
      let nextOrder;
      if (newSectionPosition === 'top') {
        nextOrder = [newSectionId, ...currentOrder];
      } else if (newSectionPosition.startsWith('after:')) {
        const afterId = newSectionPosition.slice('after:'.length);
        const idx = currentOrder.indexOf(afterId);
        nextOrder = [...currentOrder];
        if (idx !== -1) nextOrder.splice(idx + 1, 0, newSectionId);
        else nextOrder.push(newSectionId);
      } else {
        nextOrder = [...currentOrder, newSectionId];
      }

      onCommit({
        ...data,
        customSections: [...(data.customSections || []), newSec],
        sectionOrder: nextOrder,
      });
      onClose();
      return;
    }

    if (target.startsWith('custom:')) {
      if (!title.trim()) return setError('Item title is required.');
      const sid = target.slice('custom:'.length);
      const newItem = {
        id: `custom-item-${uid}`,
        title: title.trim(),
        subtitle: subtitle.trim(),
        description: description.trim(),
        tags: parseTags(tagsText),
      };
      const updatedCustom = (data.customSections || []).map((sec) =>
        sec.id === sid
          ? { ...sec, items: insertAtPlacement(sec.items || [], newItem, placement) }
          : sec
      );
      onCommit({ ...data, customSections: updatedCustom });
      onClose();
    }
  }

  const sectionOrderOptions = useMemo(() => {
    const mapLabel = (id) => {
      if (id === 'education') return data.sectionTitles?.education || 'Education';
      if (id === 'coursework')
        return (
          data.sectionTitles?.coursework ||
          'Verified Coursework & Certifications'
        );
      if (id === 'technical-stack')
        return data.sectionTitles?.technicalStack || 'Technical Stack';
      if (id === 'projects')
        return data.sectionTitles?.projects || 'Projects & Hackathon Initiatives';
      const cs = (data.customSections || []).find((s) => s.id === id);
      return cs ? cs.title : id;
    };
    return (data.sectionOrder || ['education', 'coursework', 'projects', 'technical-stack']).map((id) => ({
      id,
      label: mapLabel(id),
    }));
  }, [data]);

  return (
    <ModalShell
      open={open}
      title="Choose Where to Add"
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-800">
              1. Target Section
            </label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
            >
              <option value="projects">Projects &amp; Hackathon Initiatives</option>
              <option value="technical-stack">Technical Stack (Table Row)</option>
              <option value="education">Education</option>
              <optgroup label="Verified Coursework Groups">
                {(data.courseworkGroups || []).map((g) => (
                  <option key={g.id} value={`coursework:${g.id}`}>
                    Coursework: {g.title}
                  </option>
                ))}
                <option value="coursework-new-group">
                  + New Coursework Group
                </option>
              </optgroup>
              {(data.customSections || []).length > 0 && (
                <optgroup label="Custom Sections">
                  {data.customSections.map((s) => (
                    <option key={s.id} value={`custom:${s.id}`}>
                      {s.title}
                    </option>
                  ))}
                </optgroup>
              )}
              <option value="new-custom-section">
                + Create Brand-New Custom Section
              </option>
            </select>
          </div>

          {target !== 'new-custom-section' && target !== 'coursework-new-group' ? (
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-800">
                2. Placement Position
              </label>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              >
                <option value="top">Add at Top</option>
                <option value="bottom">Add at Bottom</option>
                {existingItems.length > 0 && (
                  <optgroup label="Insert After Specific Item">
                    {existingItems.map((item) => (
                      <option key={item.id} value={`after:${item.id}`}>
                        Insert After: {item.label}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          ) : target === 'new-custom-section' ? (
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-800">
                2. Section Position on Page
              </label>
              <select
                value={newSectionPosition}
                onChange={(e) => setNewSectionPosition(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              >
                <option value="top">Add Section at Top</option>
                <option value="bottom">Add Section at Bottom</option>
                {sectionOrderOptions.map((sec) => (
                  <option key={sec.id} value={`after:${sec.id}`}>
                    Insert After: {sec.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-end">
              <p className="text-xs text-muted">
                Creates a new group under Verified Coursework with your first course item.
              </p>
            </div>
          )}
        </div>

        {target === 'new-custom-section' && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                New Custom Section Title
              </label>
              <input
                type="text"
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                placeholder="e.g. Research Publications"
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Display Layout
              </label>
              <select
                value={newSectionLayout}
                onChange={(e) => setNewSectionLayout(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              >
                <option value="cards">Grid Cards</option>
                <option value="table">Structured Table</option>
                <option value="list">Compact List</option>
              </select>
            </div>
          </div>
        )}

        {target === 'coursework-new-group' && (
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
              New Coursework Group Title
            </label>
            <input
              type="text"
              value={newCourseworkGroupTitle}
              onChange={(e) => setNewCourseworkGroupTitle(e.target.value)}
              placeholder="e.g. Systems & Compilers"
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
            />
          </div>
        )}

        {target === 'projects' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Project Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Project name"
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Timeline
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="e.g. Dec 2026"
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
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="FastAPI, Python, MySQL"
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  16:9 Image (Upload or URL)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Optional URL or upload"
                    className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-slate-50 px-3 py-2 text-xs font-medium text-ink hover:bg-slate-100"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploading ? '...' : 'Upload'}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Systems & Algorithms / Web & Security / CAD & Research"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/chandramouli2020m/..."
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={showGithubIcon}
                    onChange={(e) => setShowGithubIcon(e.target.checked)}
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
                  value={deployUrl}
                  onChange={(e) => setDeployUrl(e.target.value)}
                  placeholder="https://your-deployment.vercel.app"
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={showDeployIcon}
                    onChange={(e) => setShowDeployIcon(e.target.checked)}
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
                rows={2}
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Related Theory &amp; Engineering Principles
              </label>
              <textarea
                rows={2}
                value={theory}
                onChange={(e) => setTheory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Practical Use
              </label>
              <textarea
                rows={2}
                value={practicalUse}
                onChange={(e) => setPracticalUse(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
          </div>
        )}

        {target === 'technical-stack' && (
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Category Name
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Embedded & Prototyping"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Technology Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Item 1, Item 2, Item 3"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
          </div>
        )}

        {target === 'education' && (
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Degree / Program
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. B.Tech in Computer Science and Engineering"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Institution
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Period
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="2025 – 2029"
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Academic Details (Optional)
              </label>
              <input
                type="text"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="CGPA / SGPA / Distinction"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
          </div>
        )}

        {(target.startsWith('coursework:') || target === 'coursework-new-group') && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Course Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Provider / University
                </label>
                <input
                  type="text"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Summary (Optional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
          </div>
        )}

        {(target === 'new-custom-section' || target.startsWith('custom:')) && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Item Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Subtitle / Date (Optional)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tags (comma-separated, optional)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2.5 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Add to Draft
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
