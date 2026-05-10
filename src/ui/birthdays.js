/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { MAX_BIRTHDAYS } from '../protocol.js';

let bdayCount = 0;

export function initBirthdays(listId, addBtnId, onChange) {
  document.getElementById(addBtnId).addEventListener('click', () => {
    addBday(listId, addBtnId, onChange);
  });
  addBday(listId, addBtnId, onChange); // start with 1 empty row
}

export function addBday(listId = 'bdayList', addBtnId = 'bdayAdd', onChange) {
  if (bdayCount >= MAX_BIRTHDAYS) return;
  bdayCount++;
  const el = document.getElementById(listId);
  const r = document.createElement('div');
  r.className = 'bday-row';
  r.innerHTML =
    `<input type="text" placeholder="Name">` +
    `<input type="text" placeholder="DD/MM" style="width:80px;text-align:center">` +
    `<button class="bday-rm">×</button>`;
  r.querySelector('.bday-rm').addEventListener('click', () => {
    r.remove();
    bdayCount--;
    document.getElementById(addBtnId).classList.toggle('hidden', bdayCount >= MAX_BIRTHDAYS);
    onChange?.();
  });
  el.appendChild(r);
  document.getElementById(addBtnId).classList.toggle('hidden', bdayCount >= MAX_BIRTHDAYS);
  onChange?.();
}

export function clearBdayRows() {
  document.getElementById('bdayList').innerHTML = '';
  bdayCount = 0;
}

/**
 * Apply saved birthday data to DOM.
 * @param {string[]} entries — array of "name|date" strings
 */
export function applyBdaySnapshot(entries, onChange) {
  clearBdayRows();
  if (entries && entries.length) {
    entries.forEach(b => {
      const [n, d] = b.split('|');
      addBday('bdayList', 'bdayAdd', onChange);
      const rows = document.querySelectorAll('.bday-row');
      const last = rows[rows.length - 1];
      const inp = last.querySelectorAll('input');
      inp[0].value = n || '';
      inp[1].value = d || '';
    });
  } else {
    addBday('bdayList', 'bdayAdd', onChange);
  }
}
