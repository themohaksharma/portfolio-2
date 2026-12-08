/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
export class CursorAgent {
  constructor(id, color, x, y) {
    this.id = id;
    this.color = color;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.ax = 0;
    this.ay = 0;
    this.phase = id * 1.73;
    this.trail = [];
  }

  addForce(x, y) {
    this.ax += x;
    this.ay += y;
  }

  integrate(dt, maxSpeed, damping) {
    this.vx = (this.vx + this.ax * dt) * damping;
    this.vy = (this.vy + this.ay * dt) * damping;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.ax = 0;
    this.ay = 0;
  }
}
