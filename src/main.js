/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { DAYS, COLORS, MASCOTS, buildClock, buildName, buildMascot, buildWeekday, buildWeekend, buildLightColor, buildLightTiming, buildNap, buildBirthdays } from './protocol.js';
import { getPreferredTheme, saveTheme, loadSnapshot, saveSnapshot, clearAll, getDefaultSnapshot } from './state.js';
import { connect as bleConnect, writeChar, onDisconnect } from './ble.js';
import { initMascots, getSelectedMascot, selectMascot } from './ui/mascots.js';
import { initSchedule } from './ui/schedule.js';
import { initNightlight, getLightState, getNapState, applyLightSnapshot, setLightOn, setNapOn, setNapLightOn } from './ui/nightlight.js';
import { initBirthdays, applyBdaySnapshot } from './ui/birthdays.js';
import { getSnapshot, refreshSummary as renderSummary } from './ui/summary.js';
import { toast } from './ui/toast.js';
import '../styles/app.css';

let savedSnapshot = null;

// ── Theme ──

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('themeBtn').textContent = theme === 'dark' ? '☀️' : '🌙';
}

window.toggleTheme = function () {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  saveTheme(next);
  applyTheme(next);
};

applyTheme(getPreferredTheme());

// ── Helpers ──

function setPill(s, t) {
  document.getElementById('pill').className = 'pill ' + s;
  document.getElementById('pillTx').textContent = t;
}

function doRefreshSummary() {
  const { lightOn, selectedColor } = getLightState();
  const { napOn, napLightOn, napColor } = getNapState();
  const snap = getSnapshot(getSelectedMascot(), lightOn, selectedColor, napOn, napLightOn, napColor);
  renderSummary(savedSnapshot, snap);
}

// ── BLE ──

onDisconnect(msg => {
  setPill('off', msg || 'Disconnected');
  document.getElementById('btnSend').disabled = false;
  document.getElementById('btnSend').textContent = 'Send all settings';
});

async function handleConnect() {
  const btn = document.getElementById('btnC');
  setPill('wait', 'Scanning...');
  btn.disabled = true;
  try {
    const name = await bleConnect();
    setPill('on', name);
    document.getElementById('cfg').classList.remove('hidden');
    btn.textContent = 'Reconnect';
    document.getElementById('footerArea').classList.remove('hidden');
    toast('Connected!');
    doRefreshSummary();
  } catch (e) {
    if (e.name !== 'NotFoundError') setPill('off', 'Error: ' + e.message);
    else setPill('off', 'Cancelled');
  }
  btn.disabled = false;
}

// ── Send ──

async function sendAll() {
  const btn = document.getElementById('btnSend');
  btn.disabled = true;
  btn.textContent = 'Sending...';

  const { lightOn, selectedColor } = getLightState();
  const { napOn, napLightOn, napColor } = getNapState();
  const mascot = getSelectedMascot();

  try {
    if (document.getElementById('syncClockCb').checked) await writeChar('clock', buildClock());
    await writeChar('name', buildName(document.getElementById('childName').value.trim()));
    await writeChar('mascot', buildMascot(mascot));

    // Schedule
    const wdDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(id => ({
      wake: document.getElementById('sch-' + id + '-w').value,
      sleep: document.getElementById('sch-' + id + '-s').value,
    }));
    const weDays = ['Sat', 'Sun'].map(id => ({
      wake: document.getElementById('sch-' + id + '-w').value,
      sleep: document.getElementById('sch-' + id + '-s').value,
    }));
    await writeChar('weekday', buildWeekday(wdDays));
    await writeChar('weekend', buildWeekend(weDays));

    // Nightlight: timing BEFORE color
    const afterWake = parseInt(document.getElementById('afterWakeDur').value);
    await writeChar('lightTiming', buildLightTiming({
      enabled: lightOn,
      afterSleep: parseInt(document.getElementById('afterSleepDur').value),
      beforeWake: parseInt(document.getElementById('beforeWakeDur').value),
      afterWake,
    }));
    await writeChar('light', buildLightColor({
      enabled: lightOn,
      colorKey: selectedColor,
      intensity: parseInt(document.getElementById('lightIntensity').value),
      afterWakeActive: afterWake > 0,
    }));

    // Nap
    await writeChar('nap', buildNap({
      enabled: napOn,
      start: document.getElementById('napStart').value,
      end: document.getElementById('napEnd').value,
      lightOn: napLightOn,
    }));
    if (napOn && napLightOn) {
      const rgb = COLORS[napColor]?.[parseInt(document.getElementById('napIntensity').value)];
      if (rgb) {
        const cb = new Uint8Array(6);
        cb[0] = rgb[0]; cb[1] = rgb[1]; cb[2] = rgb[2];
        await writeChar('light', cb);
      }
    }

    // Birthdays
    const bdayEntries = [];
    document.querySelectorAll('.bday-row').forEach(r => {
      const inp = r.querySelectorAll('input');
      const ds = inp[1].value.trim();
      if (ds && ds.includes('/')) {
        const [dd, mm] = ds.split('/').map(Number);
        if (dd && mm) bdayEntries.push({ day: dd, month: mm });
      }
    });
    await writeChar('birthday', buildBirthdays(bdayEntries));

    // Save snapshot
    savedSnapshot = getSnapshot(mascot, lightOn, selectedColor, napOn, napLightOn, napColor);
    saveSnapshot(savedSnapshot);
    document.getElementById('footerArea').classList.remove('hidden');
    toast('All settings sent!');
    btn.textContent = '✅ Sent! Send again';
    doRefreshSummary();
  } catch (e) {
    toast('Error: ' + e.message);
    btn.textContent = '⚠️ Retry';
  }
  btn.disabled = false;
}

// ── Storage clear ──

window.clearStorage = function () {
  if (!confirm('Clear all saved settings? The form will reset to defaults.')) return;
  clearAll();
  savedSnapshot = null;
  location.reload();
};

// ── Init ──

function applySnapshot(s) {
  if (!s) return;
  document.getElementById('childName').value = s.name || '';
  selectMascot(typeof s.mascot === 'number' ? s.mascot : 0);
  if (s.schedule) {
    DAYS.forEach(d => {
      const v = s.schedule[d.id]; if (!v) return;
      const parts = v.split('/');
      if (parts.length === 2) {
        document.getElementById('sch-' + d.id + '-w').value = parts[0];
        document.getElementById('sch-' + d.id + '-s').value = parts[1];
      }
    });
  }
  applyLightSnapshot(s);
  applyBdaySnapshot(s.birthdays, doRefreshSummary);
}

function init() {
  initMascots('mascotGrid', doRefreshSummary);
  initSchedule('scheduleRows', 'cloneBar', doRefreshSummary);
  initNightlight(doRefreshSummary);

  // Load saved snapshot
  savedSnapshot = loadSnapshot();
  initBirthdays('bdayList', 'bdayAdd', doRefreshSummary);
  if (savedSnapshot) {
    applySnapshot(savedSnapshot);
    document.getElementById('footerArea').classList.remove('hidden');
  }

  doRefreshSummary();

  document.getElementById('btnC').addEventListener('click', handleConnect);
  document.getElementById('btnSend').addEventListener('click', sendAll);
  document.getElementById('childName').addEventListener('input', doRefreshSummary);
  document.getElementById('syncClockCb').addEventListener('change', doRefreshSummary);
  document.addEventListener('input', doRefreshSummary);
  document.addEventListener('change', doRefreshSummary);
}

document.addEventListener('DOMContentLoaded', init);
