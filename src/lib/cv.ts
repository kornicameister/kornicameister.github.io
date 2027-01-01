import rawCv from '../data/cv.json';
import rawMeta from '../data/cv.meta.json';
import { validateCv } from './cv-shape.mjs';
import { cvDownloadName } from './cv-download.mjs';

export interface CvSocial {
  key: string;
  value: string;
}

export interface CvTask {
  project: string;
  entries: string[];
}

export interface CvExperience {
  company: string;
  position: string;
  start: string | number;
  end: string | number;
  city: string;
  tasks: CvTask[];
}

export interface CvData {
  basic: {
    firstName: string;
    lastName: string;
    position: string;
    summary?: string;
  };
  quote?: string;
  social: CvSocial[];
  experience: CvExperience[];
  cert: { title: string; code: string; when: string }[];
  skill: { category: string; subskill: string[] }[];
  education: {
    school: string;
    faculty: string;
    city: string;
    years: string;
    thesis?: string;
  }[];
}

export interface CvMeta {
  repository: string;
  /** Commit of the CV repository that produced cv.json and the PDF. */
  sha: string;
  runId: number;
  /** Build time of the CV data (UTC, whole seconds, e.g. 2027-01-01T10:16:43Z). Names the saved PDF. */
  builtAt: string;
  /** Content-hashed file name of the PDF under public/cv/. */
  pdf: string;
}

// src/data/cv.json and cv.meta.json are written by scripts/fetch-cv.mjs and committed. They are read
// at build time only. The JSON also holds contact and consent fields; pick() below drops everything
// the page does not render, so none of it can reach a page.
function pick(raw: CvData): CvData {
  return {
    basic: {
      firstName: raw.basic.firstName,
      lastName: raw.basic.lastName,
      position: raw.basic.position,
      summary: raw.basic.summary?.trim(),
    },
    quote: raw.quote?.trim(),
    social: raw.social,
    experience: raw.experience,
    cert: raw.cert,
    skill: raw.skill,
    education: raw.education,
  };
}

/** The CV data for /cv. Throws, and so fails the build, when cv.json does not have the expected shape. */
export function loadCv(): CvData {
  return pick(validateCv(rawCv) as CvData);
}

export function loadCvMeta(): CvMeta {
  const meta = rawMeta as CvMeta;
  if (
    !/^[0-9a-f]{40}$/.test(meta.sha) ||
    !/^cv\.[0-9a-f]+\.pdf$/.test(meta.pdf)
  ) {
    throw new Error('cv.meta.json: unexpected sha or pdf name');
  }
  cvDownloadName(meta.builtAt); // throws when builtAt is missing or malformed
  return meta;
}

export function dateRange(
  start: string | number,
  end: string | number,
): string {
  // The CV data holds month.year as a YAML number (10.2024); toFixed keeps a trailing zero (10.2020).
  const text = (value: string | number): string =>
    value === 'now'
      ? 'Present'
      : typeof value === 'number'
        ? value.toFixed(4)
        : value;
  return `${text(start)} - ${text(end)}`;
}

/** Skill category label: a LaTeX-style `\fa` prefix is stripped and the rest uppercased. */
export function categoryLabel(category: string): string {
  return category.startsWith('\\fa')
    ? category.slice(3).toUpperCase()
    : category;
}

/** The file name the browser saves the PDF under: CV.<builtAt with dashes for colons>.pdf. */
export function cvSavedName(meta: CvMeta): string {
  return cvDownloadName(meta.builtAt);
}
