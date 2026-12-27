# Event Timeline Processing CLI

A lightweight Node.js (CommonJS) CLI utility that processes JSON event records using **UUID** (`uuid.v4()`) and **Day.js**.

## Features

- Generates UUID v4 identifiers for events without IDs while preserving existing IDs
- Detects duplicate event IDs
- Parses, validates, and formats ISO-8601 timestamps with Day.js
- Sorts events chronologically and supports `--from` / `--to` date-range filtering
- Groups events by category and day

## Usage

```bash
npm install
npm start -- fixtures/events.json
```

Optional flags: `--from YYYY-MM-DD`, `--to YYYY-MM-DD`, `--json`.

## Testing

```bash
npm test
```

Uses the built-in Node.js test runner (`node --test`).
