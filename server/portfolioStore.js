import fs from 'node:fs/promises';
import { config, PORTFOLIO_FILE } from './config.js';
import { DEFAULT_PORTFOLIO_DATA } from '../shared/defaultPortfolio.js';

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_DATA));
}

function sanitizePortfolio(input) {
  const base = cloneDefault();
  if (!input || typeof input !== 'object') {
    return base;
  }

  if ((Number(input.version) || 1) < 5) {
    return base;
  }

  const profileInput =
    input.profile && typeof input.profile === 'object' ? input.profile : {};
  const framing =
    profileInput.photoFraming && typeof profileInput.photoFraming === 'object'
      ? {
          zoom: Math.min(2.5, Math.max(1, Number(profileInput.photoFraming.zoom) || 1)),
          offsetX: Math.min(100, Math.max(0, Number(profileInput.photoFraming.offsetX ?? 50))),
          offsetY: Math.min(100, Math.max(0, Number(profileInput.photoFraming.offsetY ?? 50))),
        }
      : base.profile.photoFraming;

  return {
    version: 7,
    updatedAt: new Date().toISOString(),
    profile: {
      name: String(profileInput.name ?? base.profile.name),
      headline: String(profileInput.headline ?? base.profile.headline),
      location: String(profileInput.location ?? base.profile.location),
      personalEmail: String(
        profileInput.personalEmail ?? base.profile.personalEmail
      ),
      academicEmail: String(
        profileInput.academicEmail ?? base.profile.academicEmail
      ),
      githubUrl: String(profileInput.githubUrl ?? base.profile.githubUrl),
      linkedinUrl: String(profileInput.linkedinUrl ?? base.profile.linkedinUrl),
      summary: String(profileInput.summary ?? base.profile.summary),
      photoUrl: String(profileInput.photoUrl ?? ''),
      photoFraming: framing,
      resumePdfUrl: String(profileInput.resumePdfUrl ?? ''),
      resumePdfName: String(profileInput.resumePdfName ?? ''),
    },
    sectionTitles: {
      education: String(
        input.sectionTitles?.education ?? base.sectionTitles.education
      ),
      coursework: String(
        input.sectionTitles?.coursework ?? base.sectionTitles.coursework
      ),
      projects: String(input.sectionTitles?.projects ?? base.sectionTitles.projects),
      technicalStack: String(
        input.sectionTitles?.technicalStack ?? base.sectionTitles.technicalStack
      ),
    },
    sectionOrder:
      Array.isArray(input.sectionOrder) && input.sectionOrder.length > 0
        ? input.sectionOrder.map(String)
        : base.sectionOrder,
    technicalStack: Array.isArray(input.technicalStack)
      ? input.technicalStack.map((row) => ({
          id: String(row.id || `stack-${Date.now()}`),
          category: String(row.category || ''),
          items: Array.isArray(row.items) ? row.items.map(String).filter(Boolean) : [],
        }))
      : base.technicalStack,
    projects: Array.isArray(input.projects)
      ? input.projects.map((proj) => ({
          id: String(proj.id || `proj-${Date.now()}`),
          title: String(proj.title || ''),
          timeline: String(proj.timeline || ''),
          category: String(proj.category || ''),
          imageUrl: String(proj.imageUrl || ''),
          imageAlt: String(proj.imageAlt || proj.title || ''),
          blueprintKind: String(proj.blueprintKind || 'architecture'),
          githubUrl: String(proj.githubUrl ?? base.profile.githubUrl),
          showGithubIcon: proj.showGithubIcon !== false,
          deployUrl: String(proj.deployUrl ?? ''),
          showDeployIcon: Boolean(proj.showDeployIcon),
          tags: Array.isArray(proj.tags) ? proj.tags.map(String).filter(Boolean) : [],
          overview: String(proj.overview || ''),
          theory: String(proj.theory || ''),
          practicalUse: String(proj.practicalUse || ''),
        }))
      : base.projects,
    education: Array.isArray(input.education)
      ? input.education.map((edu) => ({
          id: String(edu.id || `edu-${Date.now()}`),
          degree: String(edu.degree || ''),
          institution: String(edu.institution || ''),
          period: String(edu.period || ''),
          details: String(edu.details || ''),
        }))
      : base.education,
    courseworkGroups: Array.isArray(input.courseworkGroups)
      ? input.courseworkGroups.map((group) => ({
          id: String(group.id || `cw-group-${Date.now()}`),
          title: String(group.title || ''),
          items: Array.isArray(group.items)
            ? group.items.map((item) => ({
                id: String(item.id || `cw-${Date.now()}`),
                title: String(item.title || ''),
                provider: String(item.provider || ''),
                summary: String(item.summary || ''),
              }))
            : [],
        }))
      : base.courseworkGroups,
    customSections: Array.isArray(input.customSections)
      ? input.customSections.map((sec) => ({
          id: String(sec.id || `custom-${Date.now()}`),
          title: String(sec.title || 'Custom Section'),
          layout: sec.layout === 'table' || sec.layout === 'list' ? sec.layout : 'cards',
          items: Array.isArray(sec.items)
            ? sec.items.map((item) => ({
                id: String(item.id || `custom-item-${Date.now()}`),
                title: String(item.title || ''),
                subtitle: String(item.subtitle || ''),
                description: String(item.description || ''),
                tags: Array.isArray(item.tags) ? item.tags.map(String).filter(Boolean) : [],
              }))
            : [],
        }))
      : [],
  };
}

export async function readPortfolio() {
  await fs.mkdir(config.dataDir, { recursive: true });
  try {
    const raw = await fs.readFile(PORTFOLIO_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const sanitized = sanitizePortfolio(parsed);
    if ((Number(parsed?.version) || 1) < 7) {
      await fs.writeFile(PORTFOLIO_FILE, JSON.stringify(sanitized, null, 2), 'utf8');
    }
    return sanitized;
  } catch {
    const seeded = cloneDefault();
    await fs.writeFile(PORTFOLIO_FILE, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }
}

export async function writePortfolio(payload) {
  await fs.mkdir(config.dataDir, { recursive: true });
  const sanitized = sanitizePortfolio({ ...payload, version: 7 });
  await fs.writeFile(PORTFOLIO_FILE, JSON.stringify(sanitized, null, 2), 'utf8');
  return sanitized;
}

export async function resetPortfolioToDefault() {
  await fs.mkdir(config.dataDir, { recursive: true });
  const seeded = cloneDefault();
  seeded.updatedAt = new Date().toISOString();
  await fs.writeFile(PORTFOLIO_FILE, JSON.stringify(seeded, null, 2), 'utf8');
  return seeded;
}
