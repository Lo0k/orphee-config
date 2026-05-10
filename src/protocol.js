/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * Orphée BLE Protocol — Byte Encoders
 * Reverse-engineered from com.orphee.app v2.3 (Zcube / Capacitor)
 */

export const SERVICE_UUID = 'e05ff130-200f-443d-bb33-42cc423f5da4';

export const CHAR = {
  clock:       'e05ff131-200f-443d-bb33-42cc423f5da4',
  weekday:     'e05ff132-200f-443d-bb33-42cc423f5da4',
  name:        'e05ff133-200f-443d-bb33-42cc423f5da4',
  light:       'e05ff134-200f-443d-bb33-42cc423f5da4',
  lightTiming: 'e05ff135-200f-443d-bb33-42cc423f5da4',
  mascot:      'e05ff136-200f-443d-bb33-42cc423f5da4',
  birthday:    'e05ff137-200f-443d-bb33-42cc423f5da4',
  weekend:     'e05ff138-200f-443d-bb33-42cc423f5da4',
  nap:         'e05ff139-200f-443d-bb33-42cc423f5da4',
};

export const MASCOTS = [
  { idx: 0, name: 'Michel',    emoji: '🐻' },
  { idx: 1, name: 'Balthazar', emoji: '🐱' },
  { idx: 2, name: 'Leonardo',  emoji: '🦊' },
  { idx: 3, name: 'Charly',    emoji: '🦁' },
  { idx: 4, name: 'Luna',      emoji: '🦉' },
  { idx: 5, name: 'Ulysse',    emoji: '🐑' },
];

export const COLORS = {
  '#8CD6FB': { label: 'Blue',   css: '#8CD6FB', 100: [134,168,169], 75: [66,89,90],  50: [34,47,48],  25: [16,23,23] },
  '#9846DE': { label: 'Purple', css: '#9846DE', 100: [99,15,131],   75: [59,9,79],   50: [35,5,48],   25: [14,10,15] },
  '#B4E990': { label: 'Green',  css: '#B4E990', 100: [16,144,16],   75: [8,76,8],    50: [4,33,4],    25: [2,16,2] },
  '#EBC9EF': { label: 'Pink',   css: '#EBC9EF', 100: [114,80,115],  75: [64,46,64],  50: [30,21,30],  25: [14,10,14] },
};

export const COLOR_KEYS = Object.keys(COLORS);
export const MAX_BIRTHDAYS = 10;

export const DAYS = [
  { id: 'Mon', label: 'Monday',    we: false },
  { id: 'Tue', label: 'Tuesday',   we: false },
  { id: 'Wed', label: 'Wednesday', we: false },
  { id: 'Thu', label: 'Thursday',  we: false },
  { id: 'Fri', label: 'Friday',    we: false },
  { id: 'Sat', label: 'Saturday',  we: true },
  { id: 'Sun', label: 'Sunday',    we: true },
];

/** Maps UI select value → minutes. Matches original Re() function. */
export function durToMin(v) {
  return { 0: 0, 25: 15, 50: 30, 75: 60, 100: 120 }[v] || 0;
}

/** f131 — Clock. 6 bytes. Note: getUTCFullYear but local time for rest. */
export function buildClock(date = new Date()) {
  return new Uint8Array([
    date.getUTCFullYear() - 2000, date.getMonth(), date.getDate(),
    date.getHours(), date.getMinutes(), date.getSeconds(),
  ]);
}

/** f133 — Name. NFD strip + charCodeAt (matches original yc/fe). */
export function buildName(name) {
  if (!name) return new Uint8Array([0]);
  const stripped = name.normalize('NFD').replace(/[\u0300-\u036F]/g, '');
  return new Uint8Array(stripped.split('').map(c => c.charCodeAt(0)));
}

/** f136 — Mascot. 1 byte index. */
export function buildMascot(index) {
  return new Uint8Array([index]);
}

/** f132 — Weekday schedule. 20 bytes: [wH,wM,sH,sM] × 5 (Monday–Friday). */
export function buildWeekday(days) {
  const buf = new Uint8Array(20);
  days.forEach((d, i) => {
    const [wh, wm] = d.wake.split(':').map(Number);
    const [sh, sm] = d.sleep.split(':').map(Number);
    buf[i * 4] = wh; buf[i * 4 + 1] = wm; buf[i * 4 + 2] = sh; buf[i * 4 + 3] = sm;
  });
  return buf;
}

/** f138 — Weekend schedule. 8 bytes: [wH,wM,sH,sM] × 2 (Saturday–Sunday). */
export function buildWeekend(days) {
  const buf = new Uint8Array(8);
  days.forEach((d, i) => {
    const [wh, wm] = d.wake.split(':').map(Number);
    const [sh, sm] = d.sleep.split(':').map(Number);
    buf[i * 4] = wh; buf[i * 4 + 1] = wm; buf[i * 4 + 2] = sh; buf[i * 4 + 3] = sm;
  });
  return buf;
}

/** f134 — Nightlight color. 6 bytes. Bytes 3–5 duplicate RGB when afterWake active. */
export function buildLightColor({ enabled, colorKey, intensity, afterWakeActive }) {
  const buf = new Uint8Array(6);
  if (!enabled) return buf;
  const rgb = COLORS[colorKey]?.[intensity];
  if (!rgb) return buf;
  buf[0] = rgb[0]; buf[1] = rgb[1]; buf[2] = rgb[2];
  if (afterWakeActive) { buf[3] = rgb[0]; buf[4] = rgb[1]; buf[5] = rgb[2]; }
  return buf;
}

/** f135 — Nightlight timing. 3 bytes. Send BEFORE f134. */
export function buildLightTiming({ enabled, afterSleep, beforeWake, afterWake }) {
  const buf = new Uint8Array(3);
  if (!enabled) return buf;
  buf[0] = durToMin(afterSleep);
  buf[1] = durToMin(beforeWake);
  buf[2] = durToMin(afterWake);
  return buf;
}

/** f139 — Nap. 5 bytes. */
export function buildNap({ enabled, start, end, lightOn }) {
  const buf = new Uint8Array(5);
  if (!enabled) return buf;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  buf[0] = sh; buf[1] = sm; buf[2] = eh; buf[3] = em;
  buf[4] = lightOn ? 255 : 0;
  return buf;
}

/** f137 — Birthdays. Up to 10 × [day,month], sentinel FF FF after last. 22 bytes. */
export function buildBirthdays(entries) {
  const buf = new Uint8Array(22);
  const count = Math.min(entries.length, MAX_BIRTHDAYS);
  for (let i = 0; i < count; i++) {
    buf[i * 2] = entries[i].day;
    buf[i * 2 + 1] = entries[i].month;
  }
  if (count < 11) { buf[count * 2] = 0xFF; buf[count * 2 + 1] = 0xFF; }
  return buf;
}
