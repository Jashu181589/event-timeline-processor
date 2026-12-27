const { ensureEventId, findDuplicateIds } = require('./idGenerator');
const {
  isValidTimestamp,
  formatTimestamp,
  compareTimestamps,
  isWithinDateRange,
  getDailyKey,
} = require('./dateUtils');

function validateEventRecord(event) {
  const errors = [];
  if (!event || typeof event !== 'object' || Array.isArray(event)) {
    return ['Event record must be an object'];
  }

  for (const field of ['title', 'category', 'description', 'status', 'source']) {
    if (typeof event[field] !== 'string' || event[field].trim().length === 0) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  if (!isValidTimestamp(event.timestamp)) {
    errors.push('timestamp must be a valid ISO-8601 date/time string');
  }

  return errors;
}

function groupByKey(items, keyFn) {
  const groups = {};
  for (const item of items) {
    const key = keyFn(item);
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  }
  return groups;
}

function processEvents(rawEvents, options = {}) {
  const duplicateIds = findDuplicateIds(rawEvents);
  const validEvents = [];
  const invalidEvents = [];
  let generatedIdCount = 0;

  for (const [index, raw] of rawEvents.entries()) {
    const errors = validateEventRecord(raw);
    if (errors.length > 0) {
      invalidEvents.push({ index, errors });
      continue;
    }

    const { id, generated } = ensureEventId(raw);
    if (generated) {
      generatedIdCount += 1;
    }

    validEvents.push({
      id,
      title: raw.title.trim(),
      category: raw.category.trim(),
      description: raw.description.trim(),
      timestamp: raw.timestamp.trim(),
      formattedDate: formatTimestamp(raw.timestamp),
      day: getDailyKey(raw.timestamp),
      status: raw.status.trim(),
      source: raw.source.trim(),
    });
  }

  const filteredEvents =
    options.startDate || options.endDate
      ? validEvents.filter((event) =>
          isWithinDateRange(event.timestamp, options.startDate, options.endDate)
        )
      : validEvents;

  const sortedEvents = [...filteredEvents].sort((a, b) =>
    compareTimestamps(a.timestamp, b.timestamp)
  );

  const byCategory = groupByKey(sortedEvents, (e) => e.category);
  const byDay = groupByKey(sortedEvents, (e) => e.day);

  const categorySummary = Object.entries(byCategory).map(([category, events]) => ({
    category,
    count: events.length,
  }));

  const dailySummary = Object.entries(byDay).map(([day, events]) => ({
    day,
    count: events.length,
  }));

  return {
    totalInput: rawEvents.length,
    validCount: validEvents.length,
    invalidCount: invalidEvents.length,
    processedCount: sortedEvents.length,
    generatedIdCount,
    duplicateIds,
    invalidEvents,
    events: sortedEvents,
    categorySummary,
    dailySummary,
  };
}

module.exports = {
  validateEventRecord,
  processEvents,
};
