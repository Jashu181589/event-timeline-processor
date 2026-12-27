const uuid = require('uuid');

function generateEventId() {
  return uuid.v4();
}

function isValidUuid(value) {
  return typeof value === 'string' && uuid.validate(value.trim());
}

function ensureEventId(event) {
  if (event && typeof event.id === 'string' && event.id.trim().length > 0) {
    return {
      id: event.id.trim(),
      generated: false,
    };
  }
  return {
    id: generateEventId(),
    generated: true,
  };
}

function findDuplicateIds(events) {
  const seen = new Set();
  const duplicates = new Set();

  for (const event of events) {
    if (!event || typeof event.id !== 'string' || event.id.trim().length === 0) {
      continue;
    }
    const id = event.id.trim();
    if (seen.has(id)) {
      duplicates.add(id);
    } else {
      seen.add(id);
    }
  }

  return Array.from(duplicates);
}

module.exports = {
  generateEventId,
  isValidUuid,
  ensureEventId,
  findDuplicateIds,
};
