#!/usr/bin/env node
const { readEventsFile } = require('./fileReader');
const { processEvents } = require('./eventProcessor');
const { buildJsonReport, formatTerminalSummary } = require('./reportGenerator');

function parseArgs(argv) {
  const options = { filePath: null, startDate: null, endDate: null, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--from' && argv[i + 1]) {
      options.startDate = argv[i + 1];
      i += 1;
    } else if (arg === '--to' && argv[i + 1]) {
      options.endDate = argv[i + 1];
      i += 1;
    } else if (arg === '--json') {
      options.json = true;
    } else if (!arg.startsWith('--') && !options.filePath) {
      options.filePath = arg;
    }
  }
  return options;
}

function runCli(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (!opts.filePath) {
    console.error('Error: Missing events JSON file path.');
    console.log('Usage: node src/cli.js <events.json> [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--json]');
    return 1;
  }

  try {
    const rawEvents = readEventsFile(opts.filePath);
    const processed = processEvents(rawEvents, {
      startDate: opts.startDate,
      endDate: opts.endDate,
    });
    const report = buildJsonReport(processed);

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatTerminalSummary(report));
    }
    return 0;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = runCli();
}

module.exports = {
  runCli,
};
