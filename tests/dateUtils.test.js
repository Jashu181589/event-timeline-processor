const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidTimestamp,
  formatTimestamp,
  compareTimestamps,
  isWithinDateRange,
  getDailyKey,
} = require('../src/dateUtils');

describe('dateUtils (Day.js)', () => {
  it('validates valid and invalid timestamps', () => {
    assert.equal(isValidTimestamp('2026-12-20T10:15:00Z'), true);
    assert.equal(isValidTimestamp('not-a-timestamp'), false);
    assert.equal(isValidTimestamp(''), false);
  });

  it('formats timestamps and extracts daily keys', () => {
    const ts = '2026-12-20T10:15:00Z';
    assert.equal(formatTimestamp(ts), '2026-12-20 10:15:00 UTC');
    assert.equal(getDailyKey(ts), '2026-12-20');
  });

  it('compares timestamps chronologically', () => {
    assert.ok(compareTimestamps('2026-12-20T09:00:00Z', '2026-12-20T10:00:00Z') < 0);
    assert.ok(compareTimestamps('2026-12-21T00:00:00Z', '2026-12-20T10:00:00Z') > 0);
    assert.equal(compareTimestamps('2026-12-20T10:00:00Z', '2026-12-20T10:00:00Z'), 0);
  });

  it('filters timestamps against inclusive date ranges', () => {
    const ts = '2026-12-20T10:15:00Z';
    assert.equal(isWithinDateRange(ts, '2026-12-19', '2026-12-21'), true);
    assert.equal(isWithinDateRange(ts, '2026-12-20', '2026-12-20'), true);
    assert.equal(isWithinDateRange(ts, '2026-12-21', null), false);
    assert.equal(isWithinDateRange(ts, null, '2026-12-19'), false);
  });
});
