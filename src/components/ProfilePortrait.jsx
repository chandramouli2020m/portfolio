import React from 'react';

export function ProfilePortrait({
  photoUrl,
  framing = { zoom: 1, offsetX: 50, offsetY: 50 },
  name = 'Chandra Mouli K A',
}) {
  const zoom = Number(framing?.zoom) || 1;
  const offsetX = Number(framing?.offsetX ?? 50);
  const offsetY = Number(framing?.offsetY ?? 50);

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="relative rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-slate-100">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={name}
              className="h-full w-full object-cover"
              style={{
                objectPosition: `${offsetX}% ${offsetY}%`,
                transform: `scale(${zoom})`,
                transformOrigin: `${offsetX}% ${offsetY}%`,
              }}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 text-white">
              <span className="font-display text-5xl font-bold tracking-tight">
                CM
              </span>
              <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                Portrait Slot
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
