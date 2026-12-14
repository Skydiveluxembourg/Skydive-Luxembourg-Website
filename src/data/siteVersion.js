/**
 * siteVersion.js - the version line at the bottom of every page, for example
 * "Version 1.67 · Last updated 14 December 2026" (components/Footer.astro).
 *
 * Nothing here is edited for a normal update. Both values are read from the
 * repository's history when the site is built:
 *
 *   number - MAJOR, a dot, and the number of commits on the deployed branch.
 *            Every pull request merged into main adds one commit, so the
 *            number goes up by one with each update that goes live.
 *   date   - the day, in Luxembourg, of the newest of those commits.
 *
 * Raise MAJOR only for a relaunch of the whole site.
 *
 * SITE_VERSION is null when the build has no git history at all, and its
 * number is null in a shallow clone. The footer leaves out what is missing
 * rather than showing a wrong value.
 */
import { execFileSync } from 'node:child_process';
import { siteVersion } from '../utils/version.js';

const MAJOR = 1;

function git(...args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export const SITE_VERSION = siteVersion({
  major: MAJOR,
  commitCount: git('rev-list', '--count', 'HEAD'),
  commitTime: git('log', '-1', '--format=%ct'),
  shallow: git('rev-parse', '--is-shallow-repository'),
});
