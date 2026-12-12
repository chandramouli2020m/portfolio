import React, { useRef, useState } from 'react';
import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react';
import { uploadImageFile } from '../../lib/portfolioStore.js';
import { ProfilePortrait } from '../ProfilePortrait.jsx';

export function ProfileEditor({ profile, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const updateField = (key, value) => {
    onChange({ ...profile, [key]: value });
  };

  const updateFraming = (key, value) => {
    onChange({
      ...profile,
      photoFraming: {
        ...(profile.photoFraming || { zoom: 1, offsetX: 50, offsetY: 50 }),
        [key]: Number(value),
      },
    });
  };

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      updateField('photoUrl', url);
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const framing = profile.photoFraming || { zoom: 1, offsetX: 50, offsetY: 50 };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
          <h3 className="font-display text-sm font-bold text-ink">
            Profile Portrait &amp; Framing
          </h3>
          <p className="mt-1 text-xs text-muted">
            Optional portrait storage and framing preview.
          </p>

          <div className="mx-auto mt-4 max-w-[230px]">
            <ProfilePortrait
              photoUrl={profile.photoUrl}
              framing={framing}
              name={profile.name}
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload Photo'}
            </button>
            {profile.photoUrl && (
              <button
                type="button"
                onClick={() => updateField('photoUrl', '')}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          {uploadError && (
            <p className="mt-2 text-xs text-red-600">{uploadError}</p>
          )}

          <div className="mt-3">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-muted">
              Or Image URL
            </label>
            <input
              type="url"
              value={profile.photoUrl || ''}
              onChange={(e) => updateField('photoUrl', e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-line px-3 py-1.5 text-xs text-ink outline-none focus:border-blueprint"
            />
          </div>

          {profile.photoUrl && (
            <div className="mt-4 space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Crop / Frame Controls
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...profile,
                      photoFraming: { zoom: 1, offsetX: 50, offsetY: 50 },
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blueprint hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>

              <label className="block text-xs text-muted">
                Zoom ({Number(framing.zoom).toFixed(2)}x)
                <input
                  type="range"
                  min="1"
                  max="2.2"
                  step="0.05"
                  value={framing.zoom}
                  onChange={(e) => updateFraming('zoom', e.target.value)}
                  className="mt-1 w-full accent-blueprint"
                />
              </label>

              <label className="block text-xs text-muted">
                Horizontal Focus ({framing.offsetX}%)
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={framing.offsetX}
                  onChange={(e) => updateFraming('offsetX', e.target.value)}
                  className="mt-1 w-full accent-blueprint"
                />
              </label>

              <label className="block text-xs text-muted">
                Vertical Focus ({framing.offsetY}%)
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={framing.offsetY}
                  onChange={(e) => updateFraming('offsetY', e.target.value)}
                  className="mt-1 w-full accent-blueprint"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-white p-5 shadow-sm lg:col-span-8">
        <h3 className="font-display text-base font-bold text-ink">
          Identity, Contact &amp; About Summary
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Full Name"
            value={profile.name}
            onChange={(v) => updateField('name', v)}
          />
          <Field
            label="Location"
            value={profile.location}
            onChange={(v) => updateField('location', v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Headline"
              value={profile.headline}
              onChange={(v) => updateField('headline', v)}
            />
          </div>
          <Field
            label="Personal Email"
            type="email"
            value={profile.personalEmail}
            onChange={(v) => updateField('personalEmail', v)}
          />
          <Field
            label="Academic Email"
            type="email"
            value={profile.academicEmail}
            onChange={(v) => updateField('academicEmail', v)}
          />
          <Field
            label="GitHub URL"
            type="url"
            value={profile.githubUrl}
            onChange={(v) => updateField('githubUrl', v)}
          />
          <Field
            label="LinkedIn URL"
            type="url"
            value={profile.linkedinUrl}
            onChange={(v) => updateField('linkedinUrl', v)}
          />
          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
              About Summary
            </label>
            <textarea
              rows={5}
              value={profile.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line px-3.5 py-2.5 text-sm leading-relaxed text-ink outline-none focus:border-blueprint"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
        {label}
      </label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-lg border border-line px-3.5 py-2 text-sm text-ink outline-none focus:border-blueprint"
      />
    </div>
  );
}
