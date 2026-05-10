/*
 * Orphée Config
 * Copyright (c) 2026 Lo0k
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * Orphée BLE — Web Bluetooth abstraction with connection health monitoring
 */

import { SERVICE_UUID, CHAR } from './protocol.js';

let device = null;
let server = null;
let service = null;
let charRefs = {};
let healthInterval = null;
let disconnectCallback = null;

export function onDisconnect(cb) { disconnectCallback = cb; }

function startHealthCheck() {
  stopHealthCheck();
  healthInterval = setInterval(checkConnection, 10000);
}

function stopHealthCheck() {
  if (healthInterval) { clearInterval(healthInterval); healthInterval = null; }
}

async function checkConnection() {
  if (!device || !device.gatt?.connected) { handleDisconnect('Connection lost'); return; }
  try {
    await service.getCharacteristic(CHAR.mascot);
  } catch (e) {
    console.warn('Health check failed:', e.message);
    handleDisconnect('Connection lost');
  }
}

function handleDisconnect(msg) {
  stopHealthCheck();
  charRefs = {};
  disconnectCallback?.(msg || 'Disconnected');
}

/**
 * Scan, connect, discover all characteristics, start health monitoring.
 * @returns {Promise<string>} device name
 */
export async function connect() {
  if (!navigator.bluetooth) {
    throw new Error('Web Bluetooth not supported. Use Chrome or a Chromium-based browser.');
  }

  stopHealthCheck();

  device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: [SERVICE_UUID, 0x1800, 0x1801],
  });

  device.addEventListener('gattserverdisconnected', () => handleDisconnect('Disconnected'));

  server = await device.gatt.connect();
  service = await server.getPrimaryService(SERVICE_UUID);

  charRefs = {};
  for (const [key, uuid] of Object.entries(CHAR)) {
    try { charRefs[key] = await service.getCharacteristic(uuid); }
    catch (e) { console.warn(`Characteristic ${key} not found:`, e.message); }
  }

  startHealthCheck();
  return device.name || 'Orphée';
}

/**
 * Write bytes to a characteristic.
 * @param {string} key — key from CHAR
 * @param {Uint8Array} bytes
 * @returns {Promise<boolean>}
 */
export async function writeChar(key, bytes) {
  const ch = charRefs[key];
  if (!ch) { console.error(`Characteristic "${key}" not available`); return false; }
  try {
    try { await ch.writeValueWithoutResponse(bytes); }
    catch (_) { await ch.writeValueWithResponse(bytes); }
    return true;
  } catch (e) { console.error(`Write to "${key}" failed:`, e); return false; }
}
