// Fetch the newest CV build from the CV repository without cloning it.
//
//   node scripts/fetch-cv.mjs
//
// Needs the GitHub CLI (`gh`), logged in (or GH_TOKEN set). It finds the latest successful
// `ci.yml` run for a push to master, downloads the artifact `cv_<sha>_build` and writes:
//   src/data/cv.json        the CV data, read at build time only (never served as a file)
//   src/data/cv.meta.json   the CV commit SHA, run id, build time (builtAt) and the PDF file name
//   public/cv/cv.<hash>.pdf the PDF under a content-hashed name (older copies are removed)
// Any error stops the script with a non-zero exit code and changes nothing.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCv } from '../src/lib/cv-shape.mjs';
import { toBuiltAt } from '../src/lib/cv-download.mjs';

const REPO = 'kornicameister/CV';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function gh(args) {
  return execFileSync('gh', args, { encoding: 'utf8' });
}

function fail(message) {
  console.error(`fetch-cv: ${message}`);
  process.exit(1);
}

try {
  const runs = JSON.parse(
    gh([
      'api',
      `repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&status=success&per_page=1`,
    ]),
  ).workflow_runs;
  const run = runs?.[0];
  if (!run) fail('no successful ci.yml run for a push to master was found');
  const sha = String(run.head_sha);
  const runId = String(run.id);
  const builtAt = toBuiltAt(run.updated_at);
  if (!/^[0-9a-f]{40}$/.test(sha))
    fail(`head_sha is not 40 hex characters: ${sha}`);
  if (!/^\d+$/.test(runId)) fail(`run id is not numeric: ${runId}`);

  // The download goes into a new empty directory; nothing from it is executed.
  const tmp = mkdtempSync(join(tmpdir(), 'cv-fetch-'));
  try {
    gh([
      'run',
      'download',
      runId,
      '-R',
      REPO,
      '-n',
      `cv_${sha}_build`,
      '-D',
      tmp,
    ]);
    const cv = JSON.parse(readFileSync(join(tmp, 'cv.json'), 'utf8'));
    validateCv(cv);
    const pdf = readFileSync(join(tmp, 'cv.pdf'));
    if (pdf.subarray(0, 5).toString('latin1') !== '%PDF-')
      fail('cv.pdf is not a PDF');

    const hash = createHash('sha256').update(pdf).digest('hex').slice(0, 12);
    const pdfName = `cv.${hash}.pdf`;
    const pdfDir = join(root, 'public', 'cv');
    mkdirSync(pdfDir, { recursive: true });
    mkdirSync(join(root, 'src', 'data'), { recursive: true });
    for (const old of readdirSync(pdfDir)) {
      if (/^cv\.[0-9a-f]+\.pdf$/.test(old)) rmSync(join(pdfDir, old));
    }
    copyFileSync(join(tmp, 'cv.pdf'), join(pdfDir, pdfName));
    // The JSON is committed as delivered, like in the CV web (an asset read at build time).
    copyFileSync(join(tmp, 'cv.json'), join(root, 'src', 'data', 'cv.json'));
    writeFileSync(
      join(root, 'src', 'data', 'cv.meta.json'),
      `${JSON.stringify({ repository: REPO, sha, runId: Number(runId), builtAt, pdf: pdfName }, null, 2)}\n`,
    );
    console.log(`fetch-cv: ${REPO}@${sha} (run ${runId}) -> ${pdfName}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
