import assert from 'node:assert/strict';
import test from 'node:test';
import { luxembourgDate, siteVersion } from '../src/utils/version.js';

// What `git log -1 --format=%ct` prints for a commit made at that moment.
const commitTime = (iso) => String(Date.parse(iso) / 1000);

test('the version counts the commits and dates the newest one in Luxembourg', () => {
  assert.deepEqual(
    siteVersion({ major: 1, commitCount: '67', commitTime: commitTime('2026-12-14T07:07:51Z'), shallow: 'false' }),
    { number: '1.67', date: '2026-12-14' },
  );
  // Late evening in UTC is already the next day in Luxembourg: one hour ahead
  // in winter, two in summer.
  assert.equal(luxembourgDate(new Date('2026-12-14T23:30:00Z')), '2026-12-15');
  assert.equal(luxembourgDate(new Date('2026-06-30T21:30:00Z')), '2026-06-30');
  assert.equal(luxembourgDate(new Date('2026-06-30T22:30:00Z')), '2026-07-01');
});

test('an incomplete history gives no number rather than a wrong one', () => {
  const time = commitTime('2026-12-14T07:07:51Z');
  // A shallow clone holds only the newest commits, so its count is not the version.
  assert.deepEqual(siteVersion({ major: 1, commitCount: '1', commitTime: time, shallow: 'true' }), { number: null, date: '2026-12-14' });
  assert.deepEqual(siteVersion({ major: 1, commitCount: '', commitTime: time, shallow: '' }), { number: null, date: '2026-12-14' });
  // Without git, every answer is empty.
  assert.equal(siteVersion({ major: 1, commitCount: '', commitTime: '', shallow: '' }), null);
});
