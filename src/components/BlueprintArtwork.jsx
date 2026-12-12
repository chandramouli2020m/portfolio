import React from 'react';

export function BlueprintArtwork({ kind = 'architecture', title = '' }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950 text-slate-200 select-none">
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${kind}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(148, 163, 184, 0.35)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${kind})`} />
      </svg>

      <svg
        viewBox="0 0 400 225"
        className="relative z-10 h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={title}
      >
        <g strokeWidth="1.5">
          <rect x="70" y="52" width="260" height="120" rx="6" stroke="#38bdf8" fill="#0f172a" />
          <line x1="70" y1="86" x2="330" y2="86" stroke="#334155" />
          <rect x="92" y="104" width="96" height="48" rx="4" stroke="#64748b" />
          <rect x="208" y="104" width="100" height="48" rx="4" stroke="#38bdf8" />
        </g>
      </svg>
    </div>
  );
}
