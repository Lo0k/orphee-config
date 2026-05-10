/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { MASCOTS } from '../protocol.js';

let selectedMascot = 0;

export function getSelectedMascot() { return selectedMascot; }

export function selectMascot(idx) {
  selectedMascot = idx;
  document.querySelectorAll('.mascot-btn').forEach((b, i) => b.classList.toggle('sel', i === idx));
}

export function initMascots(containerId, onChange) {
  const el = document.getElementById(containerId);
  MASCOTS.forEach(m => {
    const btn = document.createElement('button');
    btn.className = 'mascot-btn' + (m.idx === selectedMascot ? ' sel' : '');
    btn.innerHTML = `<span class="em">${m.emoji}</span>${m.name}`;
    btn.addEventListener('click', () => { selectMascot(m.idx); onChange?.(); });
    el.appendChild(btn);
  });
}
