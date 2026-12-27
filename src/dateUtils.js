const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');

dayjs.extend(utc);

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/;

function parseTimestamp(value) {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value.trim())) {
    return null;
  }
  const parsed = dayjs.utc(value.trim());
  return parsed.isValid() ? parsed : null;
}

function isValidTimestamp(value) {
  return parseTimestamp(value) !== null;
}

function formatTimestamp(value, pattern = 'YYYY-MM-DD HH:mm:ss [UTC]') {
  const parsed = parseTimestamp(value);
  return parsed ? parsed.format(pattern) : null;
}

function compareTimestamps(a, b) {
  const da = parseTimestamp(a);
  const db = parseTimestamp(b);
  if (!da && !db) return 0;
  if (!da) return 1;
  if (!db) return -1;
  return da.valueOf() - db.valueOf();
}

function isWithinDateRange(value, startDate, endDate) {
  const target = parseTimestamp(value);
  if (!target) {
    return false;
  }

  if (startDate) {
    const start = parseTimestamp(startDate);
    if (!start || target.isBefore(start, 'day')) {
      return false;
    }
  }

  if (endDate) {
    const end = parseTimestamp(endDate);
    if (!end || target.isAfter(end, 'day')) {
      return false;
    }
  }

  return true;
}

function getDailyKey(value) {
  const parsed = parseTimestamp(value);
  return parsed ? parsed.format('YYYY-MM-DD') : 'invalid';
}

module.exports = {
  parseTimestamp,
  isValidTimestamp,
  formatTimestamp,
  compareTimestamps,
  isWithinDateRange,
  getDailyKey,
};
