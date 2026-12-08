/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
import { CursorEngine } from './CursorEngine.js';

const query = new URLSearchParams(location.search);
const disabled = query.get('cursor') === 'off' || query.get('swarm') === 'off' || query.get('swarm') === '0';
const forced = query.get('cursor') === 'on';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!disabled && (!reducedMotion || forced) && !document.querySelector('#mohak-cursor-engine')) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => new CursorEngine(), { once: true });
  else new CursorEngine();
}
