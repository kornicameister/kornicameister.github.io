// Shape check for src/data/cv.json: the keys and array types the /cv page relies on.
// Plain JavaScript so that the fetch script and the build can both import it.

const ARRAYS = ['experience', 'cert', 'skill', 'education'];

function fail(path, expected) {
  throw new Error(`cv.json: ${path} must be ${expected}`);
}

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim() !== '';

function requireText(obj, key, path) {
  if (!isText(obj[key])) fail(`${path}.${key}`, 'a non-empty string');
}

function requireList(obj, key, path) {
  if (!Array.isArray(obj[key])) fail(`${path}.${key}`, 'an array');
  return obj[key];
}

/** Throws an Error naming the first problem; returns the data when it has the expected shape. */
export function validateCv(cv) {
  if (!isObject(cv)) fail('the document', 'an object');
  if (!isObject(cv.basic)) fail('basic', 'an object');
  for (const key of ['firstName', 'lastName', 'position']) {
    requireText(cv.basic, key, 'basic');
  }
  requireText(cv, 'quote', 'cv');
  for (const key of ARRAYS) {
    if (requireList(cv, key, 'cv').length === 0) fail(key, 'a non-empty array');
  }
  cv.experience.forEach((job, i) => {
    const path = `experience[${i}]`;
    if (!isObject(job)) fail(path, 'an object');
    for (const key of ['company', 'position', 'city'])
      requireText(job, key, path);
    for (const key of ['start', 'end']) {
      if (!isText(job[key]) && typeof job[key] !== 'number') {
        fail(`${path}.${key}`, 'a string or a number');
      }
    }
    requireList(job, 'tasks', path).forEach((task, j) => {
      const taskPath = `${path}.tasks[${j}]`;
      if (!isObject(task)) fail(taskPath, 'an object');
      requireText(task, 'project', taskPath);
      if (!requireList(task, 'entries', taskPath).every(isText)) {
        fail(`${taskPath}.entries`, 'an array of strings');
      }
    });
  });
  cv.cert.forEach((cert, i) => {
    if (!isObject(cert)) fail(`cert[${i}]`, 'an object');
    for (const key of ['title', 'code', 'when'])
      requireText(cert, key, `cert[${i}]`);
  });
  cv.skill.forEach((group, i) => {
    const path = `skill[${i}]`;
    if (!isObject(group)) fail(path, 'an object');
    requireText(group, 'category', path);
    if (!requireList(group, 'subskill', path).every(isText)) {
      fail(`${path}.subskill`, 'an array of strings');
    }
  });
  cv.education.forEach((entry, i) => {
    if (!isObject(entry)) fail(`education[${i}]`, 'an object');
    for (const key of ['school', 'faculty', 'city', 'years']) {
      requireText(entry, key, `education[${i}]`);
    }
  });
  return cv;
}
