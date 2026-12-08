/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
export class MotionController {
  constructor(width, height) {
    this.pointer = { x: width * 0.5, y: height * 0.42, active: false, movedAt: 0 };
    this.cursor = { x: this.pointer.x, y: this.pointer.y, vx: 0, vy: 0 };
    this.hovered = null;
    this.focused = null;
    this.down = false;
    this.touch = false;
  }

  setPointer(event) {
    this.pointer.x = event.clientX;
    this.pointer.y = event.clientY;
    this.pointer.active = true;
    this.pointer.movedAt = performance.now();
    this.touch = event.pointerType === 'touch';
  }

  setHovered(element) {
    this.hovered = element || null;
  }

  setFocused(element) {
    this.focused = element || null;
  }

  setDown(value) {
    this.down = Boolean(value);
  }

  resize(width, height) {
    this.cursor.x = Math.min(width - 2, Math.max(2, this.cursor.x));
    this.cursor.y = Math.min(height - 2, Math.max(2, this.cursor.y));
  }

  focusPoint(now = performance.now()) {
    if (this.hovered?.isConnected) {
      const r = this.hovered.getBoundingClientRect();
      if (r.width && r.height) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (this.focused?.isConnected) {
      const r = this.focused.getBoundingClientRect();
      if (r.width && r.height) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (this.pointer.active && now - this.pointer.movedAt < 2200) return this.pointer;
    return null;
  }

  update(dt, bounds, guidePoint = null, reducedMotion = false) {
    const target = guidePoint || this.focusPoint();
    if (!target) return;
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-dt * 14);
    this.cursor.vx += (target.x - this.cursor.x) * alpha;
    this.cursor.vy += (target.y - this.cursor.y) * alpha;
    const ease = reducedMotion ? 1 : Math.min(1, dt * 19);
    this.cursor.x += this.cursor.vx * ease;
    this.cursor.y += this.cursor.vy * ease;
    this.cursor.x = Math.min(bounds.width, Math.max(0, this.cursor.x));
    this.cursor.y = Math.min(bounds.height, Math.max(0, this.cursor.y));
    this.cursor.vx *= reducedMotion ? 0 : 0.54;
    this.cursor.vy *= reducedMotion ? 0 : 0.54;
  }
}
