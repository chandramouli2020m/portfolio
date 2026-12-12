import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function TooltipButton({
  tooltip,
  children,
  className = '',
  ...props
}) {
  return (
    <div className="group relative inline-flex">
      <button
        type="button"
        aria-label={tooltip}
        className={className}
        {...props}
      >
        {children}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-white opacity-0 shadow-md transition-all duration-150 group-hover:-top-10 group-hover:opacity-100"
      >
        {tooltip}
      </span>
    </div>
  );
}

export function TooltipExternalLink({
  href,
  tooltip,
  children,
  className = '',
}) {
  return (
    <div className="group relative inline-flex">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tooltip}
        className={className}
      >
        {children}
      </a>
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-white opacity-0 shadow-md transition-all duration-150 group-hover:-top-10 group-hover:opacity-100"
      >
        {tooltip}
      </span>
    </div>
  );
}

export function InteractiveSocialBar({
  githubUrl,
  linkedinUrl,
  email,
  compact = false,
}) {
  const [copied, setCopied] = useState(false);

  const hasValidEmail =
    email && !email.includes('[') && email.includes('@');

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(email || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const iconBtnClass = compact
    ? 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/20'
    : 'inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/20';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {githubUrl && (
        <TooltipExternalLink
          href={githubUrl}
          tooltip="Open GitHub Profile"
          className={iconBtnClass}
        >
          <Github className="h-4 w-4" />
          {!compact && <span>GitHub</span>}
        </TooltipExternalLink>
      )}

      {linkedinUrl && (
        <TooltipExternalLink
          href={linkedinUrl}
          tooltip="Open LinkedIn Profile"
          className={iconBtnClass}
        >
          <Linkedin className="h-4 w-4" />
          {!compact && <span>LinkedIn</span>}
        </TooltipExternalLink>
      )}

      <TooltipButton
        tooltip={
          copied
            ? 'Copied to clipboard!'
            : hasValidEmail
              ? `Copy ${email}`
              : 'Copy Email'
        }
        onClick={handleCopyEmail}
        className={iconBtnClass}
      >
        {copied ? (
          <Check className="h-4 w-4 text-emerald-600" />
        ) : compact ? (
          <Mail className="h-4 w-4" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
        {!compact && (
          <span>{copied ? 'Copied!' : hasValidEmail ? email : 'Copy Email'}</span>
        )}
      </TooltipButton>

      <div className="group relative inline-flex">
        <Link
          to="/resume"
          className={
            compact
              ? 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-100'
              : 'inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600 hover:shadow-md'
          }
          aria-label="Open Resume"
        >
          <FileText className="h-4 w-4" />
          {!compact && <span>Resume</span>}
        </Link>
        <span
          role="tooltip"
          className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-white opacity-0 shadow-md transition-all duration-150 group-hover:-top-10 group-hover:opacity-100"
        >
          View / Download Resume
        </span>
      </div>
    </div>
  );
}
