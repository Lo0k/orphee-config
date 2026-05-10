# CLAUDE.md

## Architecture rule

The app exists in two forms that must stay in sync:

- `dist/index.html` — Monolithic single-file build. The deliverable.
- `src/` + `styles/` + `index.html` — Modular sources, built via `npm run build`.

**Any change must be applied to both.** When in doubt, `dist/index.html` is the source of truth.

## Protocol reference

See `README.md` for the full BLE protocol documentation. The original app source is in `archives/orphee_2.3_from-apkpure.xapk` (Capacitor/Vue.js — unzip the XAPK, then unzip `com.orphee.app.apk`, key files are in `assets/public/assets/`).

```
SHA256: 3ffd33ad2a2b63140992086eea6a411979658e35f19226e69582a798ba5917b8
```

## Pitfalls

- **f135 before f134.** The firmware expects lightTiming written before light color.
- **Name encoding.** Use `charCodeAt()` per character after NFD strip, not `TextEncoder.encode()`.
- **Clock year.** `getUTCFullYear()` for the year byte, but local time for month/day/hours/minutes/seconds.
- **Falsy zeros.** Snapshot values like `"0"` (select at Off) and `0` (mascot Michel) are falsy in JS. Use explicit checks (`=== 'number'`, `|| '0'`).
- **BLE is write-only.** No way to read current settings from the clock. Everything is persisted in localStorage.

## Workflow

```
./scripts/pin-vite-version.sh && npm install && npm run build
```

`dist/` is versioned.
