import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { ConfirmDeleteModal, ModalShell } from './ConfirmModal.jsx';

function moveItem(arr, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function TechnicalStackEditor({
  rows,
  sectionTitle,
  onTitleChange,
  onChange,
  onOpenSmartAdd,
}) {
  const [editingRow, setEditingRow] = useState(null);
  const [itemsText, setItemsText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  function openEdit(row) {
    setEditingRow({ ...row });
    setItemsText((row.items || []).join(', '));
  }

  function saveEdit(e) {
    e.preventDefault();
    if (!editingRow) return;
    const updated = {
      ...editingRow,
      items: itemsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    onChange(rows.map((r) => (r.id === updated.id ? updated : r)));
    setEditingRow(null);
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
          Add Stack Row
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
        <div className="divide-y divide-line">
          {rows.map((row, idx) => (
            <div
              key={row.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-ink">
                  {row.category}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {row.items.map((tech, tIdx) => (
                    <span
                      key={tIdx}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onChange(moveItem(rows, idx, -1))}
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 hover:text-ink disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === rows.length - 1}
                  onClick={() => onChange(moveItem(rows, idx, 1))}
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 hover:text-ink disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(row)}
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 hover:text-blueprint"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ModalShell
        open={Boolean(editingRow)}
        title="Edit Technical Stack Row"
        onClose={() => setEditingRow(null)}
        maxWidth="max-w-lg"
      >
        {editingRow && (
          <form onSubmit={saveEdit} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Category
              </label>
              <input
                type="text"
                value={editingRow.category}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, category: e.target.value })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Technologies (comma-separated)
              </label>
              <textarea
                rows={3}
                value={itemsText}
                onChange={(e) => setItemsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.category || 'this stack row'}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          onChange(rows.filter((r) => r.id !== deleteTarget.id));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function EducationAndCourseworkEditor({
  education,
  courseworkGroups,
  educationTitle,
  courseworkTitle,
  onEducationTitleChange,
  onCourseworkTitleChange,
  onEducationChange,
  onCourseworkChange,
  onOpenSmartAdd,
}) {
  const [editingEdu, setEditingEdu] = useState(null);
  const [editingGroup, setEditingGroup] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  function saveEdu(e) {
    e.preventDefault();
    onEducationChange(
      education.map((item) => (item.id === editingEdu.id ? editingEdu : item))
    );
    setEditingEdu(null);
  }

  function saveGroup(e) {
    e.preventDefault();
    onCourseworkChange(
      courseworkGroups.map((g) =>
        g.id === editingGroup.id ? { ...g, title: editingGroup.title } : g
      )
    );
    setEditingGroup(null);
  }

  function saveCourse(e) {
    e.preventDefault();
    const { groupId, item } = editingCourse;
    onCourseworkChange(
      courseworkGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((c) => (c.id === item.id ? item : c)),
            }
          : g
      )
    );
    setEditingCourse(null);
  }

  function handleConfirmDelete() {
    if (!deleteConfirm) return;
    if (deleteConfirm.kind === 'edu') {
      onEducationChange(education.filter((e) => e.id !== deleteConfirm.id));
    } else if (deleteConfirm.kind === 'group') {
      onCourseworkChange(
        courseworkGroups.filter((g) => g.id !== deleteConfirm.id)
      );
    } else if (deleteConfirm.kind === 'course') {
      onCourseworkChange(
        courseworkGroups.map((g) =>
          g.id === deleteConfirm.groupId
            ? {
                ...g,
                items: g.items.filter((i) => i.id !== deleteConfirm.id),
              }
            : g
        )
      );
    }
    setDeleteConfirm(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:items-end">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-muted">
              Education Section Heading
            </label>
            <input
              type="text"
              value={educationTitle}
              onChange={(e) => onEducationTitleChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-3 py-1.5 font-display text-sm font-bold text-ink outline-none focus:border-blueprint"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-muted">
              Coursework Section Heading
            </label>
            <input
              type="text"
              value={courseworkTitle}
              onChange={(e) => onCourseworkTitleChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-3 py-1.5 font-display text-sm font-bold text-ink outline-none focus:border-blueprint"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenSmartAdd('education')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-ink hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Education
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenSmartAdd(
                courseworkGroups[0]?.id
                  ? `coursework:${courseworkGroups[0].id}`
                  : 'coursework-new-group'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Coursework
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
        <h3 className="font-display text-sm font-bold text-ink">
          Education Entries
        </h3>
        <div className="mt-3 divide-y divide-line">
          {education.map((edu, idx) => (
            <div
              key={edu.id}
              className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-medium text-ink">{edu.degree}</p>
                <p className="text-xs text-muted">
                  {edu.institution} · {edu.period}
                </p>
                {edu.details && (
                  <p className="mt-1 font-mono text-[11px] text-slate-700">
                    {edu.details}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() =>
                    onEducationChange(moveItem(education, idx, -1))
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === education.length - 1}
                  onClick={() =>
                    onEducationChange(moveItem(education, idx, 1))
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEdu({ ...edu })}
                  className="rounded-md border border-line p-1.5 text-muted hover:text-blueprint"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({
                      kind: 'edu',
                      id: edu.id,
                      name: edu.degree,
                    })
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {courseworkGroups.map((group, gIdx) => (
          <div
            key={group.id}
            className="rounded-xl border border-line bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h4 className="font-display text-sm font-bold text-ink">
                {group.title}
              </h4>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenSmartAdd(`coursework:${group.id}`)}
                  className="mr-1 inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-[11px] font-medium text-ink hover:bg-slate-50"
                >
                  <Plus className="h-3 w-3" />
                  Add Item
                </button>
                <button
                  type="button"
                  disabled={gIdx === 0}
                  onClick={() =>
                    onCourseworkChange(moveItem(courseworkGroups, gIdx, -1))
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={gIdx === courseworkGroups.length - 1}
                  onClick={() =>
                    onCourseworkChange(moveItem(courseworkGroups, gIdx, 1))
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGroup({ ...group })}
                  className="rounded-md border border-line p-1.5 text-muted hover:text-blueprint"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({
                      kind: 'group',
                      id: group.id,
                      name: group.title,
                    })
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 divide-y divide-line">
              {group.items.map((item, iIdx) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <p className="font-mono text-xs text-muted">
                      {item.provider}
                    </p>
                    {item.summary && (
                      <p className="mt-1 text-xs text-muted">{item.summary}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={iIdx === 0}
                      onClick={() =>
                        onCourseworkChange(
                          courseworkGroups.map((g) =>
                            g.id === group.id
                              ? { ...g, items: moveItem(g.items, iIdx, -1) }
                              : g
                          )
                        )
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={iIdx === group.items.length - 1}
                      onClick={() =>
                        onCourseworkChange(
                          courseworkGroups.map((g) =>
                            g.id === group.id
                              ? { ...g, items: moveItem(g.items, iIdx, 1) }
                              : g
                          )
                        )
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCourse({
                          groupId: group.id,
                          item: { ...item },
                        })
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:text-blueprint"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          kind: 'course',
                          groupId: group.id,
                          id: item.id,
                          name: item.title,
                        })
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <ModalShell
        open={Boolean(editingEdu)}
        title="Edit Education Entry"
        onClose={() => setEditingEdu(null)}
        maxWidth="max-w-lg"
      >
        {editingEdu && (
          <form onSubmit={saveEdu} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Degree / Program
              </label>
              <input
                type="text"
                value={editingEdu.degree}
                onChange={(e) =>
                  setEditingEdu({ ...editingEdu, degree: e.target.value })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Institution
              </label>
              <input
                type="text"
                value={editingEdu.institution}
                onChange={(e) =>
                  setEditingEdu({ ...editingEdu, institution: e.target.value })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Period
              </label>
              <input
                type="text"
                value={editingEdu.period}
                onChange={(e) =>
                  setEditingEdu({ ...editingEdu, period: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Details (Optional)
              </label>
              <input
                type="text"
                value={editingEdu.details || ''}
                onChange={(e) =>
                  setEditingEdu({ ...editingEdu, details: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ModalShell
        open={Boolean(editingGroup)}
        title="Edit Coursework Group"
        onClose={() => setEditingGroup(null)}
        maxWidth="max-w-md"
      >
        {editingGroup && (
          <form onSubmit={saveGroup} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Group Title
              </label>
              <input
                type="text"
                value={editingGroup.title}
                onChange={(e) =>
                  setEditingGroup({ ...editingGroup, title: e.target.value })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditingGroup(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ModalShell
        open={Boolean(editingCourse)}
        title="Edit Coursework Item"
        onClose={() => setEditingCourse(null)}
        maxWidth="max-w-lg"
      >
        {editingCourse && (
          <form onSubmit={saveCourse} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Course Title
              </label>
              <input
                type="text"
                value={editingCourse.item.title}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    item: { ...editingCourse.item, title: e.target.value },
                  })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Provider / University
              </label>
              <input
                type="text"
                value={editingCourse.item.provider}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    item: { ...editingCourse.item, provider: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Summary (Optional)
              </label>
              <textarea
                rows={3}
                value={editingCourse.item.summary || ''}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    item: { ...editingCourse.item, summary: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmDeleteModal
        open={Boolean(deleteConfirm)}
        itemName={deleteConfirm?.name || 'this item'}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export function SectionsAndCustomEditor({
  data,
  onChange,
  onOpenSmartAdd,
}) {
  const [editingSec, setEditingSec] = useState(null);
  const [editingCustomItem, setEditingCustomItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const sectionOrder = data.sectionOrder || [
    'education',
    'coursework',
    'projects',
    'technical-stack',
  ];

  const getSectionLabel = (id) => {
    if (id === 'education')
      return data.sectionTitles?.education || 'Education';
    if (id === 'coursework')
      return (
        data.sectionTitles?.coursework ||
        'Verified Coursework & Certifications'
      );
    if (id === 'technical-stack')
      return data.sectionTitles?.technicalStack || 'Technical Stack';
    if (id === 'projects')
      return data.sectionTitles?.projects || 'Projects & Hackathon Initiatives';
    const custom = (data.customSections || []).find((s) => s.id === id);
    return custom ? custom.title : id;
  };

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'section') {
      onChange({
        ...data,
        customSections: (data.customSections || []).filter(
          (s) => s.id !== deleteTarget.sectionId
        ),
        sectionOrder: sectionOrder.filter(
          (id) => id !== deleteTarget.sectionId
        ),
      });
    } else if (deleteTarget.kind === 'item') {
      onChange({
        ...data,
        customSections: (data.customSections || []).map((s) =>
          s.id === deleteTarget.sectionId
            ? {
                ...s,
                items: s.items.filter((i) => i.id !== deleteTarget.itemId),
              }
            : s
        ),
      });
    }
    setDeleteTarget(null);
  }

  function saveSectionMeta(e) {
    e.preventDefault();
    onChange({
      ...data,
      customSections: (data.customSections || []).map((s) =>
        s.id === editingSec.id
          ? { ...s, title: editingSec.title, layout: editingSec.layout }
          : s
      ),
    });
    setEditingSec(null);
  }

  function saveCustomItem(e) {
    e.preventDefault();
    const { sectionId, item, tagsText } = editingCustomItem;
    const nextItem = {
      ...item,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    onChange({
      ...data,
      customSections: (data.customSections || []).map((s) =>
        s.id === sectionId
          ? {
              ...s,
              items: s.items.map((i) => (i.id === nextItem.id ? nextItem : i)),
            }
          : s
      ),
    });
    setEditingCustomItem(null);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-bold text-ink">
              Page Section Order
            </h3>
            <p className="text-xs text-muted">
              Reorder main sections and custom sections shown on the live site.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenSmartAdd('new-custom-section')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Custom Section
          </button>
        </div>

        <div className="mt-4 divide-y divide-line rounded-lg border border-line">
          {sectionOrder.map((secId, idx) => {
            const isCustom = secId.startsWith('custom-');
            return (
              <div
                key={secId}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-blueprint">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium text-ink">
                    {getSectionLabel(secId)}
                  </span>
                  {isCustom && (
                    <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[10px] text-blueprint">
                      Custom
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onChange({
                        ...data,
                        sectionOrder: moveItem(sectionOrder, idx, -1),
                      })
                    }
                    className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sectionOrder.length - 1}
                    onClick={() =>
                      onChange({
                        ...data,
                        sectionOrder: moveItem(sectionOrder, idx, 1),
                      })
                    }
                    className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(data.customSections || []).length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-display text-sm font-semibold text-ink">
            No custom sections yet
          </p>
          <p className="mt-1 text-xs text-muted">
            Use &ldquo;Create Custom Section&rdquo; or &ldquo;Choose Where to
            Add&rdquo; to build new sections.
          </p>
        </div>
      ) : (
        (data.customSections || []).map((sec) => (
          <div
            key={sec.id}
            className="rounded-xl border border-line bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h4 className="font-display text-base font-bold text-ink">
                  {sec.title}
                </h4>
                <p className="font-mono text-[11px] uppercase text-muted">
                  Layout: {sec.layout}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenSmartAdd(`custom:${sec.id}`)}
                  className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Block
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSec({ ...sec })}
                  className="rounded-md border border-line p-1.5 text-muted hover:text-blueprint"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      kind: 'section',
                      sectionId: sec.id,
                      name: sec.title,
                    })
                  }
                  className="rounded-md border border-line p-1.5 text-muted hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 divide-y divide-line">
              {sec.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium text-ink">{item.title}</p>
                    {item.subtitle && (
                      <p className="font-mono text-xs text-blueprint">
                        {item.subtitle}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 text-xs text-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onChange({
                          ...data,
                          customSections: data.customSections.map((s) =>
                            s.id === sec.id
                              ? { ...s, items: moveItem(s.items, idx, -1) }
                              : s
                          ),
                        })
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sec.items.length - 1}
                      onClick={() =>
                        onChange({
                          ...data,
                          customSections: data.customSections.map((s) =>
                            s.id === sec.id
                              ? { ...s, items: moveItem(s.items, idx, 1) }
                              : s
                          ),
                        })
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:bg-slate-50 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCustomItem({
                          sectionId: sec.id,
                          item: { ...item },
                          tagsText: (item.tags || []).join(', '),
                        })
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:text-blueprint"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          kind: 'item',
                          sectionId: sec.id,
                          itemId: item.id,
                          name: item.title,
                        })
                      }
                      className="rounded-md border border-line p-1.5 text-muted hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      <ModalShell
        open={Boolean(editingSec)}
        title="Edit Custom Section"
        onClose={() => setEditingSec(null)}
        maxWidth="max-w-md"
      >
        {editingSec && (
          <form onSubmit={saveSectionMeta} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Section Title
              </label>
              <input
                type="text"
                value={editingSec.title}
                onChange={(e) =>
                  setEditingSec({ ...editingSec, title: e.target.value })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Layout
              </label>
              <select
                value={editingSec.layout}
                onChange={(e) =>
                  setEditingSec({ ...editingSec, layout: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              >
                <option value="cards">Grid Cards</option>
                <option value="table">Structured Table</option>
                <option value="list">Compact List</option>
              </select>
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditingSec(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ModalShell
        open={Boolean(editingCustomItem)}
        title="Edit Custom Block"
        onClose={() => setEditingCustomItem(null)}
        maxWidth="max-w-lg"
      >
        {editingCustomItem && (
          <form onSubmit={saveCustomItem} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Title
              </label>
              <input
                type="text"
                value={editingCustomItem.item.title}
                onChange={(e) =>
                  setEditingCustomItem({
                    ...editingCustomItem,
                    item: { ...editingCustomItem.item, title: e.target.value },
                  })
                }
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Subtitle (Optional)
              </label>
              <input
                type="text"
                value={editingCustomItem.item.subtitle || ''}
                onChange={(e) =>
                  setEditingCustomItem({
                    ...editingCustomItem,
                    item: {
                      ...editingCustomItem.item,
                      subtitle: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Description
              </label>
              <textarea
                rows={3}
                value={editingCustomItem.item.description || ''}
                onChange={(e) =>
                  setEditingCustomItem({
                    ...editingCustomItem,
                    item: {
                      ...editingCustomItem.item,
                      description: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={editingCustomItem.tagsText}
                onChange={(e) =>
                  setEditingCustomItem({
                    ...editingCustomItem,
                    tagsText: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-blueprint"
              />
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditingCustomItem(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.name || 'this item'}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
