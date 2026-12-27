function buildJsonReport(processed) {
  return {
    generatedAt: new Date().toISOString(),
    totals: {
      inputEvents: processed.totalInput,
      validEvents: processed.validCount,
      invalidEvents: processed.invalidCount,
      processedEvents: processed.processedCount,
      generatedIds: processed.generatedIdCount,
      duplicateIds: processed.duplicateIds.length,
    },
    duplicateIdList: processed.duplicateIds,
    categorySummary: processed.categorySummary,
    dailySummary: processed.dailySummary,
    events: processed.events,
  };
}

function formatTerminalSummary(report) {
  const { totals, categorySummary, dailySummary } = report;
  const lines = [
    '=== Event Timeline Summary ===',
    `Input events:     ${totals.inputEvents}`,
    `Processed events: ${totals.processedEvents}`,
    `Invalid events:   ${totals.invalidEvents}`,
    `Generated IDs:    ${totals.generatedIds}`,
    `Duplicate IDs:    ${totals.duplicateIds}`,
    '',
    'By Category:',
  ];

  if (categorySummary.length === 0) {
    lines.push('  (none)');
  } else {
    for (const item of categorySummary) {
      lines.push(`  - ${item.category}: ${item.count}`);
    }
  }

  lines.push('', 'Daily Summary:');
  if (dailySummary.length === 0) {
    lines.push('  (none)');
  } else {
    for (const item of dailySummary) {
      lines.push(`  - ${item.day}: ${item.count}`);
    }
  }

  return lines.join('\n');
}

module.exports = {
  buildJsonReport,
  formatTerminalSummary,
};
