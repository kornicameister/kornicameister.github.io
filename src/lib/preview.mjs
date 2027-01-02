// Local preview of unpublished posts: PREVIEW_ALL=1 in the shell. A deploy build refuses the
// variable altogether. Call this only from astro.config.mjs: the config is evaluated before
// Astro copies .env values into process.env, so a .env file cannot switch the preview on.

/** @param {Record<string, string | undefined>} env */
export function includeUnpublished(env = process.env) {
  const deploy =
    env.REQUIRE_REAL_CV === '1' || env.GITHUB_WORKFLOW === 'deploy';
  if (deploy && env.PREVIEW_ALL !== undefined) {
    throw new Error('PREVIEW_ALL must not be set in a deploy build.');
  }
  return env.PREVIEW_ALL === '1';
}
