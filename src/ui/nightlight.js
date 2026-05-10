/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { COLORS, COLOR_KEYS } from '../protocol.js';

let lightOn = false;
let selectedColor = '#8CD6FB';
let napOn = false;
let napLightOn = false;
let napColor = '#8CD6FB';

export function getLightState() { return { lightOn, selectedColor }; }
export function getNapState() { return { napOn, napLightOn, napColor }; }

export function setLightOn(v) { lightOn = v; }
export function setSelectedColor(v) { selectedColor = v; }
export function setNapOn(v) { napOn = v; }
export function setNapLightOn(v) { napLightOn = v; }
export function setNapColor(v) { napColor = v; }

export function initNightlight(onChange) {
  buildColorRow('colorRow', 'main', onChange);
  buildColorRow('napColorRow', 'nap', onChange);

  document.getElementById('lightToggle').addEventListener('click', () => {
    lightOn = !lightOn;
    document.getElementById('lightToggle').classList.toggle('on', lightOn);
    document.getElementById('lightOpts').classList.toggle('hidden', !lightOn);
    updateLightVisibility();
    onChange?.();
  });

  document.getElementById('napToggle').addEventListener('click', () => {
    napOn = !napOn;
    document.getElementById('napToggle').classList.toggle('on', napOn);
    document.getElementById('napOpts').classList.toggle('hidden', !napOn);
    onChange?.();
  });

  document.getElementById('napLightToggle').addEventListener('click', function () {
    this.classList.toggle('on');
    napLightOn = this.classList.contains('on');
    document.getElementById('napLightOpts').classList.toggle('hidden', !napLightOn);
    onChange?.();
  });

  // Duration selects trigger color visibility
  ['afterSleepDur', 'beforeWakeDur', 'afterWakeDur'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      updateLightVisibility();
      onChange?.();
    });
  });
}

function buildColorRow(elId, mode, onChange) {
  const el = document.getElementById(elId);
  Object.entries(COLORS).forEach(([key, col]) => {
    const btn = document.createElement('button');
    btn.className = 'color-btn' + (key === (mode === 'nap' ? napColor : selectedColor) ? ' sel' : '');
    btn.style.background = col.css;
    btn.addEventListener('click', () => {
      if (mode === 'nap') napColor = key; else selectedColor = key;
      el.querySelectorAll('.color-btn').forEach(b => b.classList.remove('sel'));
      btn.classList.add('sel');
      onChange?.();
    });
    el.appendChild(btn);
  });
}

export function selectColor(rowId, colorKey, mode) {
  if (mode === 'nap') napColor = colorKey; else selectedColor = colorKey;
  const btns = document.getElementById(rowId).querySelectorAll('.color-btn');
  btns.forEach((b, i) => b.classList.toggle('sel', COLOR_KEYS[i] === colorKey));
}

export function updateLightVisibility() {
  const any =
    parseInt(document.getElementById('afterSleepDur').value) > 0 ||
    parseInt(document.getElementById('beforeWakeDur').value) > 0 ||
    parseInt(document.getElementById('afterWakeDur').value) > 0;
  document.getElementById('lightColorOpts').classList.toggle('hidden', !any);
}

/**
 * Apply saved nightlight/nap state to DOM and internal variables.
 */
export function applyLightSnapshot(s) {
  lightOn = !!s.lightOn;
  document.getElementById('lightToggle').classList.toggle('on', lightOn);
  document.getElementById('lightOpts').classList.toggle('hidden', !lightOn);
  if (s.lightColor) selectColor('colorRow', s.lightColor, 'main');
  document.getElementById('lightIntensity').value = s.lightIntensity || '100';
  document.getElementById('afterSleepDur').value = s.afterSleep || '0';
  document.getElementById('beforeWakeDur').value = s.beforeWake || '0';
  document.getElementById('afterWakeDur').value = s.afterWake || '0';

  napOn = !!s.napOn;
  document.getElementById('napToggle').classList.toggle('on', napOn);
  document.getElementById('napOpts').classList.toggle('hidden', !napOn);
  document.getElementById('napStart').value = s.napStart || '13:30';
  document.getElementById('napEnd').value = s.napEnd || '15:00';
  napLightOn = !!s.napLightOn;
  document.getElementById('napLightToggle').classList.toggle('on', napLightOn);
  document.getElementById('napLightOpts').classList.toggle('hidden', !napLightOn);
  if (s.napColor) selectColor('napColorRow', s.napColor, 'nap');
  document.getElementById('napIntensity').value = s.napIntensity || '100';

  updateLightVisibility();
}
