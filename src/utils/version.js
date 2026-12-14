// Works out the site version shown in the footer from what git reports.
// No git calls here, so it can be tested: src/data/siteVersion.js runs git
// and passes the answers in.

/** The calendar day of a moment in Luxembourg, as YYYY-MM-DD. */
export function luxembourgDate(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Luxembourg', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(date).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * major       - first part of the version number.
 * commitCount - output of `git rev-list --count HEAD`.
 * commitTime  - output of `git log -1 --format=%ct` (seconds since 1970).
 * shallow     - output of `git rev-parse --is-shallow-repository`.
 *
 * Returns { number, date }, or null when there is no history to read (the
 * files without their repository). `number` is null in a shallow clone, where
 * the count would only cover the commits that were fetched.
 */
export function siteVersion({ major, commitCount, commitTime, shallow }) {
  const seconds = Number(commitTime);
  if (!Number.isInteger(seconds) || seconds <= 0) return null;
  const count = Number(commitCount);
  const counted = shallow !== 'true' && Number.isInteger(count) && count > 0;
  return {
    number: counted ? `${major}.${count}` : null,
    date: luxembourgDate(new Date(seconds * 1000)),
  };
}
