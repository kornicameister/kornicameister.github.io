import sampleData from '../data/cv.sample.json';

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
    photoUrl?: string;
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

export interface LoadedCv {
  cv: CvData;
  /** True when the committed synthetic fixture is used because no real cv.json is present. */
  isSample: boolean;
}

// The real data (src/data/cv.json, produced from the CV repository) is not committed; see .gitignore.
const real = import.meta.glob<CvData>('../data/cv.json', {
  eager: true,
  import: 'default',
});

function cleaned(cv: CvData): CvData {
  return {
    ...cv,
    quote: cv.quote?.trim(),
    basic: { ...cv.basic, summary: cv.basic.summary?.trim() },
  };
}

export function loadCv(): LoadedCv {
  const found = Object.values(real)[0];
  if (found) return { cv: cleaned(found), isSample: false };
  // The deploy job sets REQUIRE_REAL_CV=1 so that the fixture can never be published.
  if (import.meta.env.REQUIRE_REAL_CV === '1') {
    throw new Error(
      'REQUIRE_REAL_CV=1 but src/data/cv.json is missing: refusing to build /cv from the sample fixture.',
    );
  }
  return { cv: cleaned(sampleData as CvData), isSample: true };
}

/** File name of the portrait named by the data, or undefined. The page checks that the file exists under public/media. */
export function portraitFile(photoUrl: string | undefined): string | undefined {
  const name = photoUrl?.split('/').pop()?.trim();
  return name && /^[\w.-]+$/.test(name) ? name : undefined;
}

const SOCIAL: Record<
  string,
  { label: string; url: (value: string) => string }
> = {
  github: { label: 'GitHub', url: (v) => `https://github.com/${v}` },
  linkedin: { label: 'LinkedIn', url: (v) => `https://linkedin.com/in/${v}` },
};

/** Only the known keys are rendered; anything else in the data is ignored. */
export function socialLinks(social: CvSocial[]) {
  return social.flatMap((item) => {
    const known = SOCIAL[item.key];
    return known
      ? [{ key: item.key, label: known.label, href: known.url(item.value) }]
      : [];
  });
}

export function dateRange(
  start: string | number,
  end: string | number,
): string {
  const text = (value: string | number): string =>
    value === 'now' ? 'Present' : String(value);
  return `${text(start)} - ${text(end)}`;
}

/** Skill category label: a LaTeX-style `\fa` prefix is stripped and the rest uppercased. */
export function categoryLabel(category: string): string {
  return category.startsWith('\\fa')
    ? category.slice(3).toUpperCase()
    : category;
}
