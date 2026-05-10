# Orphée Config

Web Bluetooth configuration tool for the **Orphée** educational alarm clock (by Zcube / Mon Orphée, Montpellier).

Replaces the original Android/iOS app that was removed from the Google Play Store.

## Background

The [Orphée alarm clock](https://mon-orphee.fr) is an educational e-paper clock designed for young children. It displays a mascot that sleeps and wakes according to a configurable schedule, helping children learn when it's time to stay in bed and when they can get up. It also features a nightlight and birthday celebrations.

The clock is configured over Bluetooth Low Energy (BLE) from a companion mobile app. When the original app (`com.orphee.app`) was pulled from the Google Play Store, existing owners lost the ability to reconfigure their clocks.

### Reverse engineering

The BLE protocol was reverse-engineered from version 2.3 of the original Android app, obtained as an XAPK archive from APKPure. The app turned out to be a **Capacitor/Vue.js** hybrid — not native Android — meaning all the BLE logic was written in readable JavaScript rather than compiled bytecode.

The key source files were:
- `assets/public/assets/app-e293bf05.js` — main application logic, BLE writes, state management
- `assets/public/assets/conversion-e10241ae.js` — byte conversion utilities (`fe`/`yc` text encoder, `Re` timing mapper)

The protocol uses a single BLE service (`e05ff130-...`) with 9 write-only characteristics (`f131`–`f139`). There is no read capability — the clock receives settings but never reports its current state back. The original app compensated for this by persisting all settings client-side in a Pinia store.

## Prerequisites

1. **A Chromium-based browser** — Chrome, Brave, Edge, Opera, or Vivaldi. Firefox and Safari do not support Web Bluetooth. On iOS, no browser supports it (Apple blocks the API).

2. **Bluetooth enabled** on your device. On Android, location services must also be turned on (this is an Android requirement for BLE scanning, not a GPS tracker).

3. **Allow Bluetooth in Chrome** — when you tap "Connect to Orphée" for the first time, Chrome will ask permission to use Bluetooth. Accept the prompt. If you accidentally denied it, go to Chrome Settings → Site Settings → Bluetooth and allow it for the page, or tap the lock icon in the address bar to reset permissions.

4. **Orphée plugged in and BLE active** — the clock only accepts Bluetooth connections for 15 minutes after being powered on. If the connection window has expired, unplug the clock and plug it back in, or press the small pin hole underneath to reactivate BLE.

## Usage

Open `dist/index.html` in your browser. Tap "Connect to Orphée", select the clock from the Bluetooth popup, configure your settings, and tap "Send all settings".

Your settings are saved locally in the browser. Next time you open the page, the form will be pre-filled with the last values you sent.

For local development with hot reload: `npm run dev`.

## Build

Requires **Node.js 18+** and npm. Dependencies target the latest versions by default. On older Node versions (18 to 20.18), run `./scripts/pin-vite-version.sh` to downgrade Vite to a compatible version.

```bash
./scripts/pin-vite-version.sh          # adjusts package.json to match your Node version
./scripts/pin-vite-version.sh --reset  # restores package.json to defaults (latest)
npm install                            # installs dependencies
npm run build                          # produces dist/index.html (single self-contained file)
npm run clean                          # removes the .vite build cache (keeps dist/)
npm run purge                          # full reset: removes node_modules, dist, package-lock.json, .vite and restores package.json to defaults
```

The `dist/` folder contains a single `index.html` with all CSS and JS inlined. It can be opened directly in any Chromium-based browser — no server needed.

`npm run build` triggers a `postbuild` hook that runs `./scripts/apply-license-headers.sh`, which injects an SPDX copyright header into source files and the freshly built `dist/index.html`. The year and author are read dynamically from the `Copyright (c) YEAR AUTHOR` line in `LICENSE`, and the script is idempotent (files that already have a header are skipped).

## Version control

The `dist/` folder is versioned so the built file is always available without requiring a build step.

## Project structure

```
orphee-config/
├── index.html               # HTML shell (no inline scripts)
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite + single-file plugin config
├── LICENSE                  # AGPL-3.0-only + third-party / decompilation notice
├── README.md                # This file
├── CHANGELOG.md             # Version history
├── CLAUDE.md                # Project context for Claude Code
├── scripts/
│   ├── pin-vite-version.sh        # Adjusts Vite version for your Node, --reset restores defaults
│   └── apply-license-headers.sh   # Injects SPDX copyright headers (run as postbuild hook)
├── archives/
│   └── orphee_2.3_from-apkpure.xapk # Original app (protocol reference)
├── src/
│   ├── main.js              # App init, wires UI ↔ state ↔ BLE
│   ├── ble.js               # Web Bluetooth connect/write + health check
│   ├── protocol.js          # Pure byte encoders (no DOM)
│   ├── state.js             # Snapshot persistence (localStorage)
│   └── ui/
│       ├── mascots.js       # Mascot selector grid
│       ├── schedule.js      # Weekly schedule with clone shortcuts
│       ├── nightlight.js    # Light color/timing controls
│       ├── birthdays.js     # Dynamic birthday list (add/remove)
│       ├── summary.js       # Settings summary with snapshot diff
│       └── toast.js         # Toast notifications
├── styles/
│   └── app.css              # All styles
└── dist/
    └── index.html           # ← Built single-file output
```

## BLE Protocol Reference

Reverse-engineered from `com.orphee.app` v2.3 (Capacitor/Vue.js app by Zcube).

### Device

| Property | Value |
|----------|-------|
| Chip | ESP32 |
| Transport | BLE (Bluetooth Low Energy) |
| BLE timeout | 15 min after power-on |
| Reactivate BLE | Unplug/replug or use pin hole underneath |

### Service

| UUID | Description |
|------|-------------|
| `e05ff130-200f-443d-bb33-42cc423f5da4` | Orphée configuration service |

### Characteristics

All are **WRITE** / **WRITE NO RESPONSE** only (no READ).

| UUID suffix | Key | Size | Description |
|-------------|-----|------|-------------|
| `f131` | clock | 6 B | Clock sync |
| `f132` | weekday | 20 B | Mon–Fri schedule |
| `f133` | name | var | Child's name |
| `f134` | light | 6 B | Nightlight color |
| `f135` | lightTiming | 3 B | Nightlight durations |
| `f136` | mascot | 1 B | Mascot selection |
| `f137` | birthday | 22 B | Birthdays |
| `f138` | weekend | 8 B | Sat–Sun schedule |
| `f139` | nap | 5 B | Nap mode |

### Byte formats

#### f131 — Clock (6 bytes)

```
[year - 2000, month (0-based), day, hours, minutes, seconds]
```

Note: year uses `getUTCFullYear()`, other fields use local time.

#### f132 — Weekday schedule (20 bytes)

```
[monWakeH, monWakeM, monSleepH, monSleepM,
 tueWakeH, tueWakeM, tueSleepH, tueSleepM,
 ... (5 days × 4 bytes)]
```

Hours and minutes as plain integers (not BCD).

#### f133 — Child's name (variable length)

Accents stripped via NFD normalization, encoded as `charCodeAt()` per character:

```js
name.normalize('NFD').replace(/[\u0300-\u036F]/g, '')
    .split('').map(c => c.charCodeAt(0))
```

#### f134 — Nightlight color (6 bytes)

```
[R, G, B, R2, G2, B2]
```

- Bytes 0–2: main color at selected intensity
- Bytes 3–5: duplicate of 0–2 when "after wake" timing is active, else `[0, 0, 0]`

**Color × Intensity table:**

| Color | 100% | 75% | 50% | 25% |
|-------|------|-----|-----|-----|
| Blue `#8CD6FB` | 134, 168, 169 | 66, 89, 90 | 34, 47, 48 | 16, 23, 23 |
| Purple `#9846DE` | 99, 15, 131 | 59, 9, 79 | 35, 5, 48 | 14, 10, 15 |
| Green `#B4E990` | 16, 144, 16 | 8, 76, 8 | 4, 33, 4 | 2, 16, 2 |
| Pink `#EBC9EF` | 114, 80, 115 | 64, 46, 64 | 30, 21, 30 | 14, 10, 14 |

#### f135 — Nightlight timing (3 bytes)

```
[afterSleepMinutes, beforeWakeMinutes, afterWakeMinutes]
```

**⚠️ Send order: f135 must be written BEFORE f134.**

Duration mapping (original `Re()` function):

| Select value | Minutes |
|-------------|---------|
| 0 | 0 (off) |
| 25 | 15 |
| 50 | 30 |
| 75 | 60 |
| 100 | 120 |

#### f136 — Mascot (1 byte)

| Index | Name | Animal |
|-------|------|--------|
| 0 | Michel | 🐻 Bear |
| 1 | Balthazar | 🐱 Cat |
| 2 | Leonardo | 🦊 Fox |
| 3 | Charly | 🦁 Lion |
| 4 | Luna | 🦉 Owl |
| 5 | Ulysse | 🐑 Sheep |

#### f137 — Birthdays (22 bytes)

Up to 10 entries, each `[day, month]`, sentinel `[0xFF, 0xFF]` after last, rest zeroed:

```
[day1, month1, day2, month2, ..., 0xFF, 0xFF, 0, 0, ...]
```

#### f138 — Weekend schedule (8 bytes)

Same format as f132, for Saturday and Sunday (2 days × 4 bytes).

#### f139 — Nap (5 bytes)

```
[startH, startM, endH, endM, lightFlag]
```

- `lightFlag`: `0xFF` = nap nightlight on, `0x00` = off
- When nap light is on, the nap color is also written to f134
