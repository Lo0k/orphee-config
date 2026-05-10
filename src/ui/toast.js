/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/** Show a transient toast notification. */
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}
