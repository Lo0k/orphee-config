# Changelog

All notable changes to the Orphée Config project.

## [1.2.0] — 2026-05-09

### Added
- Licensed under **AGPL-3.0-only**: `LICENSE` file (with notice on the archived APK and project context for owners of the discontinued companion app), SPDX headers in all source files and `dist/index.html`, `license` + `author` fields in `package.json`
- `scripts/apply-license-headers.sh` to (re)inject the SPDX header into sources and the build output — year and author read dynamically from `LICENSE`, idempotent, wired as a `postbuild` hook so `npm run build` keeps `dist/index.html` headed automatically

### Changed
- Shell scripts moved into `scripts/` and renamed for clarity (`setup.sh` → `scripts/pin-vite-version.sh`)

### Fixed
- `npm run clean` now only clears the `.vite` cache (was wiping the versioned `dist/` folder)
- `npm run purge` now also restores `package.json` to the default Vite version, so a full reset truly returns the project to a clean slate

## [1.1.0] — 2026-04-05

### Added
- Merged weekly schedule: all 7 days in a single view (instead of separate weekday/weekend sections)
- Full day names (Monday, Tuesday... instead of abbreviations)
- Schedule clone shortcuts: Monday → Weekdays, Monday → All week, Saturday → Sunday
- Copy-down button (⬇) on each day row to apply values to all days below
- Settings summary before send, showing only parameters that differ from last-sent state
- Settings persistence: last-sent configuration saved in localStorage and restored on page reload
- Light and dark theme with automatic system preference detection and manual toggle
- BLE connection health check every 10 seconds (detects disconnection or timeout)
- Nightlight color and intensity controls hidden when all duration selects are off
- Dynamic birthday management with add (+) and remove (×) buttons
- Clear saved settings button
- Improved error message when Web Bluetooth is not available (lists all compatible browsers)

### Changed
- Clock synchronization is now opt-in (unchecked by default) instead of automatic on connect

## [1.0.0] — 2026-04-05

Initial release. Feature parity with the original Orphée Android app (com.orphee.app v2.3).

- BLE connection to Orphée alarm clock
- Child's name configuration with automatic accent stripping
- Mascot selection: Michel, Balthazar, Leonardo, Charly, Luna, Ulysse
- Weekday schedule (Monday–Friday) and weekend schedule (Saturday–Sunday)
- Nightlight: 4 colors, 4 intensity levels, 3 duration controls (after sleep, before wake, after wake)
- Nap mode with configurable time range and optional nightlight
- Birthdays: up to 10 entries
- Clock synchronization
- CLAUDE.md for Claude Code integration
- Original XAPK archived in `archives/` for protocol reference
