// The name a visitor's browser saves the CV PDF under. The build time of the CV data (cv.meta.json, field
// builtAt) is the date in the name, so the name changes exactly when the CV changes.
const BUILT_AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/** "CV.2027-01-01T10-16-43Z.pdf" from "2027-01-01T10:16:43Z". Colons are not allowed in file names on some systems. */
export function cvDownloadName(builtAt) {
  if (typeof builtAt !== 'string' || !BUILT_AT.test(builtAt)) {
    throw new Error(
      `cv.meta.json: builtAt must look like 2027-01-01T10:16:43Z, got ${JSON.stringify(builtAt)}`,
    );
  }
  return `CV.${builtAt.replaceAll(':', '-')}.pdf`;
}

/** Whole-second UTC form ("2027-01-01T10:16:43Z") of a timestamp such as the GitHub API returns. */
export function toBuiltAt(value) {
  const time = typeof value === 'string' ? new Date(value) : new Date(NaN);
  if (Number.isNaN(time.getTime())) {
    throw new Error(`builtAt: not a date: ${JSON.stringify(value)}`);
  }
  return time.toISOString().replace(/\.\d{3}Z$/, 'Z');
}
