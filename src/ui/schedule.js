/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { DAYS } from '../protocol.js';
import { toast } from './toast.js';

export function initSchedule(rowsId, cloneBarId, onChange) {
  const rowsEl = document.getElementById(rowsId);
  DAYS.forEach(day => {
    const defW = day.we ? '08:00' : '07:30';
    const defS = day.we ? '20:00' : '19:45';
    const r = document.createElement('div');
    r.className = 'sch-day';
    r.innerHTML =
      `<span class="dl${day.we ? ' we' : ''}">${day.label}</span>` +
      `<input type="time" id="sch-${day.id}-w" value="${defW}">` +
      `<input type="time" id="sch-${day.id}-s" value="${defS}">` +
      `<button class="copy-btn" title="Copy to all days below">⬇</button>`;

    r.querySelector('.copy-btn').addEventListener('click', () => {
      const idx = DAYS.indexOf(day);
      if (idx >= DAYS.length - 1) return;
      const targets = DAYS.slice(idx + 1);
      cloneDay(day.id, targets.map(d => d.id));
      toast('Copied to ' + targets.map(d => d.label).join(', '));
      onChange?.();
    });

    rowsEl.appendChild(r);
  });

  const cloneEl = document.getElementById(cloneBarId);
  [
    { label: 'Monday → Weekdays', fn: () => cloneDay('Mon', ['Tue', 'Wed', 'Thu', 'Fri']) },
    { label: 'Monday → All week', fn: () => cloneDay('Mon', ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) },
    { label: 'Saturday → Sunday', fn: () => cloneDay('Sat', ['Sun']) },
  ].forEach(s => {
    const btn = document.createElement('button');
    btn.className = 'btn-sm';
    btn.textContent = s.label;
    btn.addEventListener('click', () => { s.fn(); toast('Applied!'); onChange?.(); });
    cloneEl.appendChild(btn);
  });
}

function cloneDay(src, targets) {
  const w = document.getElementById('sch-' + src + '-w').value;
  const s = document.getElementById('sch-' + src + '-s').value;
  targets.forEach(t => {
    document.getElementById('sch-' + t + '-w').value = w;
    document.getElementById('sch-' + t + '-s').value = s;
  });
}
