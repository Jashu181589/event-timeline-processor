const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readEventsFile, EventInputError } = require('../src/fileReader');
const { processEvents } = require('../src/eventProcessor');
const { buildJsonReport, formatTerminalSummary } = require('../src/reportGenerator');

describe('eventProcessor, fileReader, and reportGenerator', () => {
  let tempDir;

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'event-timeline-test-'));
  });

  after(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('processes fixtures/events.json, generates missing UUIDs, sorts chronologically, and groups', () => {
    const raw = readEventsFile('fixtures/events.json');
    const processed = processEvents(raw);

    assert.equal(processed.totalInput, 4);
    assert.equal(processed.processedCount, 4);
    assert.equal(processed.generatedIdCount, 2);
    assert.equal(processed.invalidCount, 0);

    // Chronological order: 09:45 before 10:15
    assert.equal(processed.events[0].title, 'Cache Warmup Started');
    assert.equal(processed.events[1].title, 'Database Migration Completed');
    assert.equal(processed.events[1].id, '550e8400-e29b-41d4-a716-446655440001');

    // Daily and category grouping
    assert.equal(processed.dailySummary.length, 2);
    assert.equal(processed.categorySummary.length, 3);

    const report = buildJsonReport(processed);
    const summary = formatTerminalSummary(report);
    assert.match(summary, /Event Timeline Summary/);
    assert.match(summary, /deployment: 2/);
  });

  it('filters events by date range', () => {
    const raw = readEventsFile('fixtures/events.json');
    const processed = processEvents(raw, {
      startDate: '2026-12-21',
      endDate: '2026-12-21',
    });

    assert.equal(processed.processedCount, 2);
    assert.equal(processed.dailySummary.length, 1);
    assert.equal(processed.dailySummary[0].day, '2026-12-21');
  });

  it('handles empty event collections cleanly', () => {
    const processed = processEvents([]);
    assert.equal(processed.processedCount, 0);
    assert.equal(processed.dailySummary.length, 0);
    assert.equal(processed.categorySummary.length, 0);
  });

  it('throws EventInputError for missing files and invalid JSON', () => {
    assert.throws(
      () => readEventsFile(path.join(tempDir, 'missing.json')),
      (err) => err instanceof EventInputError && err.code === 'FILE_NOT_FOUND'
    );

    const badJson = path.join(tempDir, 'bad.json');
    fs.writeFileSync(badJson, '{ bad json', 'utf8');
    assert.throws(
      () => readEventsFile(badJson),
      (err) => err instanceof EventInputError && err.code === 'INVALID_JSON'
    );
  });
});
