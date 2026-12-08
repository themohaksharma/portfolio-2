/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
import { MotionController } from './MotionController.js';
import { SwarmController } from './SwarmController.js';
import { AnimationTimeline } from './AnimationTimeline.js';
import { InteractionController } from './InteractionController.js';
import { SoundController } from './SoundController.js';
import { AccessibilityController } from './AccessibilityController.js';

const ACCENT = '#ef535c';

export class CursorEngine {
  constructor() {
    this.reducedMotion = false;
    this.visible = !document.hidden;
    this.destroyed = false;
    this.speed = 1;
    this.speedLevels = [1, 1.5, 2];
    this.speedIndex = 0;
    this.lastFrame = 0;
    this.frameId = 0;
    this.width = innerWidth;
    this.height = innerHeight;
    this.host = this.createHost();
    this.cursorStyle = document.createElement('style');
    this.cursorStyle.textContent = '@media (hover:hover) and (pointer:fine) { .mohak-custom-cursor body, .mohak-custom-cursor body * { cursor:none !important; } }';
    document.head.appendChild(this.cursorStyle);
    document.documentElement.classList.add('mohak-custom-cursor');
    this.canvas = this.host.shadowRoot.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.controls = this.host.shadowRoot.querySelector('.controls');
    this.status = this.host.shadowRoot.querySelector('.status');
    this.progress = this.host.shadowRoot.querySelector('.meter i');
    this.motion = new MotionController(this.width, this.height);
    this.swarm = new SwarmController(this.width, this.height, this.agentCount());
    this.sound = new SoundController((enabled) => this.updateSound(enabled));
    this.timeline = new AnimationTimeline({
      onStep: (target, index, total, label) => this.onStep(target, index, total, label),
      onState: (state) => this.onTimelineState(state),
    });
    this.interactions = new InteractionController({ engine: this, motion: this.motion, timeline: this.timeline, sound: this.sound, controls: this.controls });
    this.accessibility = new AccessibilityController({
      onReducedMotion: (value) => this.setReducedMotion(value),
      onEscape: () => this.destroy(),
      onPause: () => this.timeline.pause(),
    });
    this.resize();
    this.updateSound(false);
    this.tourStartPending = !this.reducedMotion;
    if (this.tourStartPending && this.visible) window.setTimeout(() => this.startTourIfReady(), 650);
    this.frameId = requestAnimationFrame((time) => this.frame(time));
  }

  agentCount() {
    return matchMedia('(max-width: 640px)').matches ? 4 : 7;
  }

  createHost() {
    const host = document.createElement('div');
    host.id = 'mohak-cursor-engine';
    host.setAttribute('aria-label', 'Mohak cursor experience');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;contain:strict;';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host { all:initial; }
        .surface { position:absolute; inset:0; pointer-events:none; color:#f7f4f2; font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
        canvas { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
        .controls { position:absolute; left:50%; bottom:max(18px,env(safe-area-inset-bottom)); transform:translate(-50%,18px); opacity:0; display:flex; align-items:center; gap:7px; max-width:calc(100vw - 20px); padding:7px; border:1px solid rgba(255,255,255,.13); border-radius:12px; background:rgba(10,10,12,.91); box-shadow:0 12px 35px rgba(0,0,0,.4),0 0 18px rgba(239,83,92,.12); backdrop-filter:blur(15px); pointer-events:auto; white-space:nowrap; transition:opacity .35s ease,transform .35s ease; }
        .controls.ready { opacity:1; transform:translate(-50%,0); }
        .status { min-width:88px; max-width:124px; overflow:hidden; text-overflow:ellipsis; color:#d8d4d5; font:500 10px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; }
        .meter { width:48px; height:3px; border-radius:4px; overflow:hidden; background:#343033; }
        .meter i { display:block; width:0; height:100%; background:${ACCENT}; transition:width .25s ease; }
        button { appearance:none; border:1px solid transparent; border-radius:7px; padding:7px 9px; min-height:28px; background:#222124; color:#f4eeee; font:600 10px/1 ui-monospace,SFMono-Regular,Menlo,monospace; cursor:pointer; transition:background .16s ease,border-color .16s ease,color .16s ease; }
        button:hover { background:#343034; border-color:rgba(255,255,255,.15); }
        button:focus-visible { outline:2px solid ${ACCENT}; outline-offset:2px; }
        button[aria-pressed="true"] { color:#ff9297; background:rgba(239,83,92,.14); border-color:rgba(239,83,92,.28); }
        button.close { min-width:28px; padding-inline:8px; font-size:14px; }
        @media(max-width:640px) { .controls { bottom:max(10px,env(safe-area-inset-bottom)); gap:4px; padding:5px; } .status { min-width:64px; max-width:76px; font-size:9px; } .meter { width:30px; } button { padding:6px 7px; min-height:27px; font-size:9px; } }
        @media(prefers-reduced-motion:reduce) { .controls,button,.meter i { transition-duration:.01ms; } }
      </style>
      <div class="surface">
        <canvas aria-hidden="true"></canvas>
        <div class="controls" role="toolbar" aria-label="Portfolio cursor controls">
          <span class="status" aria-live="polite">Cursor ready</span>
          <span class="meter" aria-hidden="true"><i></i></span>
          <button type="button" data-action="tour" aria-pressed="false" aria-label="Pause or resume guided tour">Tour</button>
          <button type="button" data-action="speed" aria-label="Change tour speed">1×</button>
          <button type="button" data-action="sound" aria-pressed="false" aria-label="Enable sound">Sound off</button>
          <button type="button" data-action="replay" aria-label="Replay guided tour">Replay</button>
          <button type="button" class="close" data-action="close" aria-label="Close cursor experience" title="Close (Escape)">×</button>
        </div>
      </div>`;
    document.documentElement.appendChild(host);
    requestAnimationFrame(() => root.querySelector('.controls')?.classList.add('ready'));
    return host;
  }

  setReducedMotion(value) {
    this.reducedMotion = Boolean(value);
    if (this.reducedMotion) this.timeline?.pause();
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    this.width = innerWidth;
    this.height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.motion?.resize(this.width, this.height);
    this.swarm?.setCount(this.agentCount(), this.width, this.height);
  }

  refreshTargetBounds() {
    // The timeline reads live element bounds; this hook is intentionally cheap.
  }

  setVisible(value) {
    this.visible = Boolean(value);
    if (this.visible && !this.destroyed) {
      this.lastFrame = 0;
      this.frameId = requestAnimationFrame((time) => this.frame(time));
      this.startTourIfReady();
    } else {
      cancelAnimationFrame(this.frameId);
    }
  }

  startTourIfReady() {
    if (!this.tourStartPending || this.destroyed || !this.visible || this.reducedMotion) return;
    this.tourStartPending = false;
    this.timeline.start();
  }

  onStep(target, index, total, label = '') {
    if (!target) {
      this.status.textContent = 'Tour complete';
      this.progress.style.width = '100%';
      this.sound.cue('complete');
      return;
    }
    this.status.textContent = `${label} · ${index + 1}/${total}`;
    this.progress.style.width = `${((index + 1) / total) * 100}%`;
    this.sound.cue('step');
  }

  onTimelineState(state) {
    const button = this.host.shadowRoot.querySelector('[data-action="tour"]');
    if (button) {
      button.textContent = state === 'running' ? 'Pause' : 'Tour';
      button.setAttribute('aria-pressed', String(state === 'running'));
    }
  }

  updateSound(enabled) {
    const button = this.host?.shadowRoot.querySelector('[data-action="sound"]');
    if (!button) return;
    button.textContent = enabled ? 'Sound on' : 'Sound off';
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', enabled ? 'Disable sound' : 'Enable sound');
  }

  cycleSpeed() {
    this.speedIndex = (this.speedIndex + 1) % this.speedLevels.length;
    this.speed = this.speedLevels[this.speedIndex];
    const button = this.host.shadowRoot.querySelector('[data-action="speed"]');
    if (button) button.textContent = `${this.speed}×`;
  }

  frame(time) {
    if (this.destroyed || !this.visible) return;
    const dt = Math.min(0.04, Math.max(0, (time - (this.lastFrame || time)) / 1000));
    this.lastFrame = time;
    this.timeline.update(dt, this.speed);
    const guide = this.timeline.current?.target?.getBoundingClientRect();
    const guidePoint = guide ? { x: guide.left + guide.width / 2, y: guide.top + guide.height / 2 } : null;
    this.motion.update(dt, { width: this.width, height: this.height }, guidePoint, this.reducedMotion);
    const anchor = this.motion.focusPoint(time) || this.motion.cursor;
    this.swarm.update(dt, anchor, { width: this.width, height: this.height }, this.reducedMotion);
    this.draw();
    this.frameId = requestAnimationFrame((next) => this.frame(next));
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx || !this.host.isConnected) return;
    ctx.clearRect(0, 0, this.width, this.height);
    const focusElement = this.motion.hovered?.isConnected ? this.motion.hovered : this.timeline.current?.target;
    if (focusElement) this.drawFocus(focusElement);
    for (const agent of this.swarm.agents) this.drawAgent(agent);
    const { x, y } = this.motion.cursor;
    const hover = Boolean(this.motion.hovered);
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(x, y, this.motion.down ? 13 : hover ? 11 : 9, 0, Math.PI * 2);
    ctx.strokeStyle = hover ? '#fff5f4' : ACCENT;
    ctx.lineWidth = this.motion.down ? 2.5 : 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, this.motion.down ? 3.2 : 2.4, 0, Math.PI * 2);
    ctx.fillStyle = hover ? '#fff5f4' : ACCENT;
    ctx.fill();
    ctx.restore();
  }

  drawAgent(agent) {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.reducedMotion && agent.trail.length > 2) {
      ctx.beginPath();
      agent.trail.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.strokeStyle = `${agent.color}33`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const size = 2.6 + (agent.id % 3) * 0.55;
    ctx.beginPath();
    ctx.arc(agent.x, agent.y, size, 0, Math.PI * 2);
    ctx.fillStyle = agent.color;
    ctx.shadowColor = agent.color;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  drawFocus(element) {
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > this.height) return;
    const ctx = this.ctx;
    const pad = 7;
    const x = Math.max(5, rect.left - pad), y = Math.max(5, rect.top - pad);
    const w = Math.min(this.width - x - 5, rect.width + pad * 2);
    const h = Math.min(this.height - y - 5, rect.height + pad * 2);
    const radius = Math.min(8, w / 2, h / 2);
    ctx.save();
    ctx.globalAlpha = this.reducedMotion ? 0.65 : 0.34 + Math.sin(performance.now() / 260) * 0.09;
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    this.interactions.destroy();
    this.accessibility.destroy();
    this.sound.destroy();
    this.host.style.pointerEvents = 'none';
    this.controls.style.pointerEvents = 'none';
    this.host.remove();
    this.cursorStyle.remove();
    document.documentElement.classList.remove('mohak-custom-cursor');
  }
}
