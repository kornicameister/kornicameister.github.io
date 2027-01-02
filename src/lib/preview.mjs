// Local preview of unpublished posts: PREVIEW_ALL=1. It reads the process environment only,
// so a .env file cannot switch it on. A deploy build refuses the variable altogether.

/** @param {Record<string, string | undefined>} env */
export function includeUnpublished(env = process.env) {
  const deploy =
    env.REQUIRE_REAL_CV === '1' || env.GITHUB_WORKFLOW === 'deploy';
  if (deploy && env.PREVIEW_ALL !== undefined) {
    throw new Error('PREVIEW_ALL must not be set in a deploy build.');
  }
  return env.PREVIEW_ALL === '1';
}
