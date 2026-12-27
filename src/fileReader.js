const fs = require('node:fs');
const path = require('node:path');

class EventInputError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'EventInputError';
    this.code = code;
  }
}

function readEventsFile(filePath) {
  if (!filePath || typeof filePath !== 'string' || filePath.trim().length === 0) {
    throw new EventInputError('A path to an events JSON file is required.', 'MISSING_PATH');
  }

  const resolvedPath = path.resolve(filePath);
  let raw;
  try {
    raw = fs.readFileSync(resolvedPath, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      throw new EventInputError(`Events file not found: ${resolvedPath}`, 'FILE_NOT_FOUND');
    }
    throw new EventInputError(`Unable to read events file: ${error.message}`, 'FILE_READ_ERROR');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new EventInputError(`Invalid JSON in events file: ${error.message}`, 'INVALID_JSON');
  }

  if (!Array.isArray(parsed)) {
    throw new EventInputError('Events JSON root must be an array.', 'INVALID_INPUT');
  }

  return parsed;
}

module.exports = {
  EventInputError,
  readEventsFile,
};
