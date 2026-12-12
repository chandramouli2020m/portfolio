import React from 'react';
import { X } from 'lucide-react';

export function ModalShell({ open, title, onClose, children, maxWidth = 'max-w-2xl' }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-xl border border-line bg-white shadow-2xl`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-slate-100 hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDeleteModal({ open, itemName, onCancel, onConfirm }) {
  return (
    <ModalShell
      open={open}
      title="Confirm Deletion"
      onClose={onCancel}
      maxWidth="max-w-md"
    >
      <p className="text-sm leading-relaxed text-muted">
        Are you sure you want to delete{' '}
        <span className="font-semibold text-ink">{itemName}</span>? This will
        remove it from your draft until you save and publish.
      </p>
      <div className="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Delete
        </button>
      </div>
    </ModalShell>
  );
}
