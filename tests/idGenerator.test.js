const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  generateEventId,
  isValidUuid,
  ensureEventId,
  findDuplicateIds,
} = require('../src/idGenerator');

describe('idGenerator (uuid)', () => {
  it('generates valid unique UUID v4 identifiers', () => {
    const id1 = generateEventId();
    const id2 = generateEventId();

    assert.equal(isValidUuid(id1), true);
    assert.equal(isValidUuid(id2), true);
    assert.notEqual(id1, id2);
  });

  it('preserves existing identifiers and generates missing ones', () => {
    const existing = ensureEventId({ id: '550e8400-e29b-41d4-a716-446655440001' });
    assert.equal(existing.id, '550e8400-e29b-41d4-a716-446655440001');
    assert.equal(existing.generated, false);

    const missing = ensureEventId({ title: 'No ID' });
    assert.equal(isValidUuid(missing.id), true);
    assert.equal(missing.generated, true);
  });

  it('detects duplicate event identifiers', () => {
    const dupes = findDuplicateIds([
      { id: 'evt-1' },
      { id: 'evt-2' },
      { id: 'evt-1' },
      { title: 'no-id' },
    ]);
    assert.deepEqual(dupes, ['evt-1']);
  });
});
