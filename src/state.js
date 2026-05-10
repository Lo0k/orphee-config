/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * Orphée Config — Snapshot persistence (localStorage)
 *
 * Snapshots capture the full form state as a plain object.
 * Saved after each successful send, loaded on startup to pre-fill the form.
 * The summary compares current form state vs saved snapshot.
 */

import { DAYS } from './protocol.js';

const STORAGE_KEY = 'orphee-config';
const THEME_KEY = 'orphee-theme';

// ── Theme ──

export function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

// ── Snapshots ──

export function getDefaultSnapshot() {
  const sched = {};
  DAYS.forEach(d => { sched[d.id] = d.we ? '08:00/20:00' : '07:30/19:45'; });
  return {
    name: '', mascot: 0, schedule: sched,
    lightOn: false, lightColor: '#8CD6FB', lightIntensity: '100',
    afterSleep: '0', beforeWake: '0', afterWake: '0',
    napOn: false, napStart: '13:30', napEnd: '15:00',
    napLightOn: false, napColor: '#8CD6FB', napIntensity: '100',
    birthdays: [],
  };
}

export function saveSnapshot(snap) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snap)); }
  catch (e) { console.warn('localStorage save failed', e); }
}

export function loadSnapshot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function clearAll() {
  localStorage.removeItem(STORAGE_KEY);
}
