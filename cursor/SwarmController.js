/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
import { CursorAgent } from './CursorAgent.js';

const COLORS = ['#f15c64', '#f4b6b9', '#d4d2d4', '#ff858b', '#a9a5aa', '#faf7f4', '#bc303b'];

export class SwarmController {
  constructor(width, height, count = 7) {
    this.agents = [];
    this.count = count;
    this.clock = 0;
    this.setCount(count, width, height);
  }

  setCount(count, width, height) {
    this.count = Math.max(1, Math.min(9, count));
    while (this.agents.length < this.count) {
      const id = this.agents.length;
      this.agents.push(new CursorAgent(id, COLORS[id % COLORS.length], width * 0.5, height * 0.42));
    }
    this.agents.length = this.count;
  }

  update(dt, anchor, bounds, reducedMotion = false) {
    this.clock += dt;
    if (!anchor) return;
    const count = this.agents.length;
    const radius = Math.min(100, Math.max(46, bounds.width * 0.075));
    const desired = this.agents.map((agent, i) => {
      const angle = (i / count) * Math.PI * 2 + this.clock * 0.42 + agent.phase * 0.12;
      const breathing = reducedMotion ? 0 : Math.sin(this.clock * 1.2 + agent.phase) * 9;
      return {
        x: anchor.x + Math.cos(angle) * (radius + breathing),
        y: anchor.y + Math.sin(angle) * (radius * 0.56 + breathing * 0.5),
      };
    });

    const neighborRadius = 150;
    for (let i = 0; i < count; i++) {
      const agent = this.agents[i];
      let sepX = 0, sepY = 0, alignX = 0, alignY = 0, centerX = 0, centerY = 0, neighbors = 0;
      for (let j = 0; j < count; j++) {
        if (i === j) continue;
        const other = this.agents[j];
        const dx = agent.x - other.x, dy = agent.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 0.001 || distance > neighborRadius) continue;
        neighbors++;
        centerX += other.x;
        centerY += other.y;
        alignX += other.vx;
        alignY += other.vy;
        if (distance < 54) {
          const weight = (54 - distance) / 54;
          sepX += (dx / distance) * weight;
          sepY += (dy / distance) * weight;
        }
      }

      const goal = desired[i];
      const guideX = goal.x - agent.x, guideY = goal.y - agent.y;
      const guideLength = Math.max(1, Math.hypot(guideX, guideY));
      agent.addForce((guideX / guideLength) * 200, (guideY / guideLength) * 200);
      agent.addForce(sepX * 290, sepY * 290);
      if (neighbors) {
        const cx = centerX / neighbors - agent.x, cy = centerY / neighbors - agent.y;
        const cl = Math.max(1, Math.hypot(cx, cy));
        const ax = alignX / neighbors - agent.vx, ay = alignY / neighbors - agent.vy;
        const al = Math.max(1, Math.hypot(ax, ay));
        agent.addForce((cx / cl) * 34 + (ax / al) * 26, (cy / cl) * 34 + (ay / al) * 26);
      }
      agent.addForce((anchor.x - agent.x) * 0.5, (anchor.y - agent.y) * 0.5);
    }

    for (let i = 0; i < this.agents.length; i++) {
      const agent = this.agents[i];
      if (reducedMotion) {
        agent.x = desired[i].x;
        agent.y = desired[i].y;
        agent.vx = 0;
        agent.vy = 0;
        agent.trail.length = 0;
      } else {
        agent.integrate(dt, 250, Math.exp(-dt * 1.3));
      }
      agent.x = Math.max(-16, Math.min(bounds.width + 16, agent.x));
      agent.y = Math.max(-16, Math.min(bounds.height + 16, agent.y));
      agent.trail.push({ x: agent.x, y: agent.y });
      if (agent.trail.length > 7) agent.trail.shift();
    }
  }
}
