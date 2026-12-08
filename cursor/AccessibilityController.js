/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
export class AccessibilityController {
  constructor({ onReducedMotion, onEscape, onPause } = {}) {
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.onReducedMotion = onReducedMotion || (() => {});
    this.onEscape = onEscape || (() => {});
    this.onPause = onPause || (() => {});
    this.motionHandler = (event) => this.onReducedMotion(event.matches);
    this.keyHandler = (event) => {
      if (event.key === 'Escape') this.onEscape();
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) this.onPause();
    };
    this.motionQuery.addEventListener?.('change', this.motionHandler);
    window.addEventListener('keydown', this.keyHandler, true);
    this.onReducedMotion(this.motionQuery.matches);
  }

  destroy() {
    this.motionQuery.removeEventListener?.('change', this.motionHandler);
    window.removeEventListener('keydown', this.keyHandler, true);
  }
}
