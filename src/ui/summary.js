/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { DAYS, MASCOTS, COLORS, durToMin } from '../protocol.js';
import { getDefaultSnapshot } from '../state.js';

/**
 * Build a snapshot of the current form state.
 */
export function getSnapshot(selectedMascot, lightOn, selectedColor, napOn, napLightOn, napColor) {
  const sched = {};
  DAYS.forEach(d => {
    sched[d.id] = document.getElementById('sch-' + d.id + '-w').value + '/' +
                  document.getElementById('sch-' + d.id + '-s').value;
  });
  const bdays = [];
  document.querySelectorAll('.bday-row').forEach(r => {
    const inp = r.querySelectorAll('input');
    const n = inp[0].value.trim(), d = inp[1].value.trim();
    if (n || d) bdays.push(n + '|' + d);
  });
  return {
    name: document.getElementById('childName').value.trim(),
    mascot: selectedMascot,
    schedule: sched,
    lightOn, lightColor: selectedColor,
    lightIntensity: document.getElementById('lightIntensity').value,
    afterSleep: document.getElementById('afterSleepDur').value,
    beforeWake: document.getElementById('beforeWakeDur').value,
    afterWake: document.getElementById('afterWakeDur').value,
    napOn, napStart: document.getElementById('napStart').value,
    napEnd: document.getElementById('napEnd').value,
    napLightOn, napColor,
    napIntensity: document.getElementById('napIntensity').value,
    birthdays: bdays,
  };
}

/**
 * Refresh the summary panel, showing only settings that differ from the saved snapshot.
 */
export function refreshSummary(savedSnapshot, snap) {
  const cur = snap;
  const ref = savedSnapshot || getDefaultSnapshot();
  const L = [];

  if (document.getElementById('syncClockCb').checked) {
    L.push({ i: '🕐', t: 'Clock', v: 'Synchronize to phone time' });
  }

  if (cur.name !== ref.name) L.push({ i: '👶', t: 'Name', v: cur.name || '(empty)' });
  if (cur.mascot !== ref.mascot) L.push({ i: MASCOTS[cur.mascot].emoji, t: 'Mascot', v: MASCOTS[cur.mascot].name });

  // Schedule
  let schedChanged = false;
  DAYS.forEach(d => { if (cur.schedule[d.id] !== ref.schedule[d.id]) schedChanged = true; });
  if (schedChanged) {
    const pats = {};
    DAYS.forEach(d => { const k = cur.schedule[d.id]; if (!pats[k]) pats[k] = []; pats[k].push(d.label); });
    const sp = Object.entries(pats).map(([k, days]) => { const [w, s] = k.split('/'); return days.join(', ') + ' ' + w + '–' + s; });
    L.push({ i: '📅', t: 'Schedule', v: sp.join(' · ') });
  }

  // Nightlight
  const curLight = JSON.stringify({ on: cur.lightOn, c: cur.lightColor, i: cur.lightIntensity, aS: cur.afterSleep, bW: cur.beforeWake, aW: cur.afterWake });
  const refLight = JSON.stringify({ on: ref.lightOn, c: ref.lightColor, i: ref.lightIntensity, aS: ref.afterSleep, bW: ref.beforeWake, aW: ref.afterWake });
  if (curLight !== refLight) {
    if (cur.lightOn) {
      const col = COLORS[cur.lightColor].label;
      const timings = [];
      const aS = parseInt(cur.afterSleep), bW = parseInt(cur.beforeWake), aW = parseInt(cur.afterWake);
      if (aS) timings.push(durToMin(aS) + 'min after sleep');
      if (bW) timings.push(durToMin(bW) + 'min before wake');
      if (aW) timings.push(durToMin(aW) + 'min after wake');
      L.push({ i: '💡', t: 'Nightlight', v: col + ' ' + cur.lightIntensity + '%' + (timings.length ? ' · ' + timings.join(', ') : '') });
    } else {
      L.push({ i: '💡', t: 'Nightlight', v: 'off' });
    }
  }

  // Nap
  const curNap = JSON.stringify({ on: cur.napOn, s: cur.napStart, e: cur.napEnd, l: cur.napLightOn, c: cur.napColor, i: cur.napIntensity });
  const refNap = JSON.stringify({ on: ref.napOn, s: ref.napStart, e: ref.napEnd, l: ref.napLightOn, c: ref.napColor, i: ref.napIntensity });
  if (curNap !== refNap) {
    if (cur.napOn) L.push({ i: '😴', t: 'Nap', v: cur.napStart + '–' + cur.napEnd });
    else L.push({ i: '😴', t: 'Nap', v: 'off' });
  }

  // Birthdays
  const curBd = JSON.stringify(cur.birthdays.filter(b => b !== '|'));
  const refBd = JSON.stringify((ref.birthdays || []).filter(b => b !== '|'));
  if (curBd !== refBd) {
    const bd = [];
    cur.birthdays.forEach(b => { const [n, d] = b.split('|'); if (n && d) bd.push(n + ' ' + d); });
    L.push({ i: '🎂', t: 'Birthdays', v: bd.length ? bd.join(', ') : 'none' });
  }

  const box = document.getElementById('summaryBox');
  if (!L.length) {
    box.innerHTML = '<div class="s-empty">No changes to send</div>';
  } else {
    box.innerHTML = L.map(l =>
      `<div class="s-item"><span class="s-icon">${l.i}</span><span>${l.t}: </span><span class="s-val">${l.v}</span></div>`
    ).join('');
  }
}
