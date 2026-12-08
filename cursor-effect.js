/*
 * Original portfolio cursor tour.
 * Copyright (c) 2026 Mohak Sharma
 * Distributed under the MIT License; see licenses/CURSOR-EFFECT-MIT.txt.
 */
(() => {
  'use strict';

  const query = new URLSearchParams(window.location.search);
  const disabled = query.get('cursor') === 'off';
  const forced = query.get('cursor') === '1';
  const once = query.get('cursor') === 'once';
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (disabled || (reducedMotion && !forced)) return;
  if (once) {
    try {
      if (sessionStorage.getItem('portfolio-cursor-tour-seen') === '1') return;
    } catch (_) {}
  }

  const TARGET_SELECTORS = [
    '.hero-name',
    '.hero-role-pill',
    '#about .section-title',
    '#featured-project',
    '.layer-tab',
    '#projects .section-title',
    '.bento-card',
    '#contact .contact-title',
    '#contact .social-links-row',
  ];

  const AGENT_OFFSETS = [
    [-28, -12], [24, -8], [-16, 20], [21, 18], [0, -27],
  ];
  const AGENT_COLORS = ['#f3f4f6', '#ef4444', '#d5d5da', '#ff7777', '#ffffff'];

  class PortfolioCursorTour {
    constructor() {
      this.host = null;
      this.shadow = null;
      this.canvas = null;
      this.context = null;
      this.hud = null;
      this.status = null;
      this.progress = null;
      this.tourButton = null;
      this.speedButton = null;
      this.soundButton = null;
      this.liveButton = null;
      this.replayButton = null;
      this.targets = [];
      this.targetIndex = -1;
      this.target = null;
      this.tourActive = false;
      this.tourComplete = false;
      this.stepElapsed = 0;
      this.speedIndex = 0;
      this.speeds = [1, 2, 3];
      this.soundEnabled = true;
      this.soundUnlockPending = false;
      this.audio = null;
      this.agents = AGENT_OFFSETS.map((_, index) => ({
        x: innerWidth * .5,
        y: innerHeight * .5,
        trail: [],
        index,
      }));
      this.pointer = { x: innerWidth * .5, y: innerHeight * .5, inside: false, movedAt: 0 };
      this.hovered = null;
      this.pulses = [];
      this.unbind = [];
      this.lastFrame = 0;
      this.frameId = 0;
      this.clock = 0;
      this.destroyed = false;

      this.createOverlay();
      this.targets = this.collectTargets();
      this.resize();
      this.bindEvents();
      this.frameId = requestAnimationFrame((time) => this.frame(time));
      window.setTimeout(() => this.beginTour(), 750);
    }

    collectTargets() {
      const found = [];
      for (const selector of TARGET_SELECTORS) {
        for (const element of document.querySelectorAll(selector)) {
          if (element.matches('.layer-tab') && element.dataset.layer !== '1') continue;
          if (element.matches('.bento-card') && element.dataset.project !== 'shelfwise') continue;
          if (!found.includes(element)) found.push(element);
        }
      }
      return found;
    }

    createOverlay() {
      this.host = document.createElement('div');
      this.host.id = 'portfolio-cursor-tour';
      this.host.setAttribute('aria-label', 'Portfolio cursor tour');
      this.host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483000!important;display:block!important;pointer-events:none!important;contain:strict!important;';
      this.shadow = this.host.attachShadow({ mode: 'open' });
      this.shadow.innerHTML = `
        <style>
          :host { all: initial; }
          .surface { position: absolute; inset: 0; overflow: hidden; pointer-events: none; color: #f5f5f5; font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
          canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
          .hud { position: absolute; left: 50%; bottom: max(18px, env(safe-area-inset-bottom)); transform: translate(-50%, 16px); display: flex; align-items: center; gap: 8px; max-width: calc(100vw - 24px); padding: 6px 7px 6px 11px; border: 1px solid rgba(255,255,255,.11); border-radius: 10px; background: rgba(12,12,14,.94); box-shadow: 0 10px 32px rgba(0,0,0,.48), 0 0 24px rgba(239,68,68,.10); backdrop-filter: blur(14px); color: #ddd; font: 500 11px/1 Inter, system-ui, sans-serif; opacity: 0; transition: opacity .4s ease, transform .4s cubic-bezier(.2,.8,.2,1); pointer-events: auto; white-space: nowrap; user-select: none; }
          .hud.on { opacity: 1; transform: translate(-50%, 0); }
          .status { display: flex; align-items: center; gap: 7px; min-width: 116px; font-variant-numeric: tabular-nums; color: #c7c7cc; }
          .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 10px rgba(239,68,68,.7); }
          .meter { width: 56px; height: 3px; border-radius: 2px; background: #29292c; overflow: hidden; }
          .meter i { display: block; width: 0; height: 100%; border-radius: inherit; background: #ef4444; transition: width .3s ease; }
          button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-height: 28px; padding: 7px 9px; border: 1px solid transparent; border-radius: 6px; background: #242426; color: #f1f1f2; cursor: pointer; font: 600 11px/1 Inter, system-ui, sans-serif; transition: background .16s ease, border-color .16s ease, color .16s ease; }
          button:hover { background: #333336; border-color: rgba(255,255,255,.12); }
          button:focus-visible { outline: 2px solid #ef4444; outline-offset: 2px; }
          button.active { background: rgba(239,68,68,.16); color: #ff8585; border-color: rgba(239,68,68,.25); }
          button.primary { background: #c92f36; color: white; }
          button.primary:hover { background: #e13c43; }
          button[hidden] { display: none; }
          button.sound { min-width: 55px; }
          button.close { padding-inline: 9px; color: #bdbdc2; font-size: 15px; }
          button.close:hover { color: white; background: rgba(239,68,68,.22); }
          .sep { width: 1px; height: 15px; background: rgba(255,255,255,.12); }
          @media (max-width: 640px) {
            .hud { gap: 4px; bottom: max(10px, env(safe-area-inset-bottom)); padding: 5px; }
            .status { min-width: 76px; gap: 5px; font-size: 10px; }
            .meter { width: 34px; }
            button { min-height: 27px; padding: 6px 7px; font-size: 10px; }
            button.sound { min-width: 48px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .hud, button { transition-duration: .01ms; }
          }
        </style>
        <div class="surface">
          <canvas aria-hidden="true"></canvas>
          <div class="hud" role="toolbar" aria-label="Guided cursor animation controls">
            <div class="status" aria-live="polite"><span class="status-dot"></span><span class="status-text">Preparing tour</span></div>
            <span class="meter" aria-hidden="true"><i></i></span>
            <button data-action="tour" class="active" type="button" aria-pressed="true" title="Pause or resume the guided tour">Touring</button>
            <button data-action="speed" type="button" title="Tour speed">1×</button>
            <button data-action="sound" class="sound" type="button" aria-pressed="true" title="Sound on (M)">Tap for sound</button>
            <button data-action="live" class="primary" type="button" hidden title="Dismiss the animation">Go live</button>
            <button data-action="replay" type="button" hidden title="Replay the guided tour">Replay</button>
            <span class="sep" aria-hidden="true"></span>
            <button data-action="close" class="close" type="button" aria-label="Close guided cursor animation" title="Exit (Esc)">×</button>
          </div>
        </div>`;
      document.documentElement.appendChild(this.host);
      this.canvas = this.shadow.querySelector('canvas');
      this.context = this.canvas.getContext('2d');
      this.hud = this.shadow.querySelector('.hud');
      this.status = this.shadow.querySelector('.status-text');
      this.progress = this.shadow.querySelector('.meter i');
      this.tourButton = this.shadow.querySelector('[data-action="tour"]');
      this.speedButton = this.shadow.querySelector('[data-action="speed"]');
      this.soundButton = this.shadow.querySelector('[data-action="sound"]');
      this.liveButton = this.shadow.querySelector('[data-action="live"]');
      this.replayButton = this.shadow.querySelector('[data-action="replay"]');
      requestAnimationFrame(() => this.hud?.classList.add('on'));
    }

    addListener(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      this.unbind.push(() => target.removeEventListener(type, handler, options));
    }

    bindEvents() {
      this.addListener(window, 'resize', () => this.resize(), { passive: true });
      this.addListener(window, 'scroll', () => this.updateHoverTarget(), { passive: true });
      this.addListener(window, 'pointermove', (event) => this.onPointerMove(event), { passive: true });
      this.addListener(window, 'pointerleave', () => { this.pointer.inside = false; }, { passive: true });
      this.addListener(window, 'pointerdown', (event) => {
        const path = event.composedPath?.() || [];
        this.soundUnlockPending = path.includes(this.soundButton)
          && this.soundEnabled
          && (!this.audio || this.audio.state !== 'running');
        if (!path.includes(this.hud)) this.pauseTour();
        this.pointer.x = event.clientX;
        this.pointer.y = event.clientY;
        this.pointer.inside = true;
        this.pointer.movedAt = performance.now();
        this.pulses.push({ x: event.clientX, y: event.clientY, age: 0 });
        this.unlockSound();
      }, true);
      this.addListener(this.hud, 'click', (event) => this.onControl(event));
      this.addListener(window, 'keydown', (event) => {
        const node = event.target;
        if (node && /INPUT|TEXTAREA|SELECT/.test(node.tagName)) return;
        if (event.key === 'Escape') {
          event.stopPropagation();
          this.dismiss(false);
        } else if ((event.key === 'm' || event.key === 'M') && !event.metaKey && !event.ctrlKey && !event.altKey) {
          event.preventDefault();
          this.toggleSound();
        } else if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
          this.pauseTour();
        }
      }, true);
      this.addListener(window, 'wheel', () => this.pauseTour(), { passive: true });
      this.addListener(window, 'touchstart', () => this.pauseTour(), { passive: true });
    }

    resize() {
      if (!this.canvas || !this.context) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(innerWidth * ratio);
      this.canvas.height = Math.round(innerHeight * ratio);
      this.canvas.style.width = `${innerWidth}px`;
      this.canvas.style.height = `${innerHeight}px`;
      this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    beginTour() {
      if (this.destroyed || !this.targets.length) return;
      this.tourActive = true;
      this.tourComplete = false;
      this.targetIndex = -1;
      this.advanceTarget();
      this.updateSoundControl();
      if (once) {
        try { sessionStorage.setItem('portfolio-cursor-tour-seen', '1'); } catch (_) {}
      }
    }

    pauseTour() {
      if (!this.tourActive || this.destroyed) return;
      this.tourActive = false;
      this.status.textContent = 'Tour paused · cursor active';
      this.tourButton.textContent = 'Tour';
      this.tourButton.classList.remove('active');
      this.tourButton.setAttribute('aria-pressed', 'false');
    }

    advanceTarget() {
      if (this.destroyed || !this.targets.length) return;
      this.targetIndex += 1;
      if (this.targetIndex >= this.targets.length) {
        this.finishTour();
        return;
      }
      this.target = this.targets[this.targetIndex];
      this.stepElapsed = 0;
      const section = this.target.closest('section');
      const rect = this.target.getBoundingClientRect();
      const outOfView = rect.top < 90 || rect.bottom > innerHeight - 130;
      const sectionChanged = section && section !== this.currentSection;
      if (section) this.currentSection = section;
      if (sectionChanged || outOfView) {
        const scrollTarget = sectionChanged ? section : this.target;
        scrollTarget.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: sectionChanged ? 'start' : 'center' });
      }
      this.status.textContent = `Guiding · ${this.targetIndex + 1} / ${this.targets.length}`;
      this.progress.style.width = `${((this.targetIndex + 1) / this.targets.length) * 100}%`;
      this.playCue(380 + (this.targetIndex % 5) * 55, .055);
    }

    finishTour() {
      this.tourActive = false;
      this.tourComplete = true;
      this.status.textContent = 'Tour complete · cursor active';
      this.progress.style.width = '100%';
      this.tourButton.hidden = true;
      this.speedButton.hidden = true;
      this.liveButton.hidden = false;
      this.replayButton.hidden = false;
      this.playCue(660, .085);
    }

    replayTour() {
      this.targetIndex = -1;
      this.currentSection = null;
      this.tourComplete = false;
      this.tourActive = true;
      this.tourButton.hidden = false;
      this.speedButton.hidden = false;
      this.liveButton.hidden = true;
      this.replayButton.hidden = true;
      this.tourButton.textContent = 'Touring';
      this.tourButton.classList.add('active');
      this.tourButton.setAttribute('aria-pressed', 'true');
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
      this.advanceTarget();
    }

    onControl(event) {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      if (action === 'close') this.dismiss(false);
      else if (action === 'live') this.dismiss(true);
      else if (action === 'replay') this.replayTour();
      else if (action === 'tour') {
        if (this.tourComplete) return;
        if (this.tourActive) this.pauseTour();
        else {
          this.tourActive = true;
          this.tourButton.textContent = 'Touring';
          this.tourButton.classList.add('active');
          this.tourButton.setAttribute('aria-pressed', 'true');
        }
      } else if (action === 'speed') {
        this.speedIndex = (this.speedIndex + 1) % this.speeds.length;
        button.textContent = `${this.speeds[this.speedIndex]}×`;
      } else if (action === 'sound') {
        if (this.soundUnlockPending) this.soundUnlockPending = false;
        else this.toggleSound();
      }
    }

    onPointerMove(event) {
      this.pointer.x = event.clientX;
      this.pointer.y = event.clientY;
      this.pointer.inside = true;
      this.pointer.movedAt = performance.now();
      this.updateHoverTarget();
    }

    updateHoverTarget() {
      if (!this.pointer.inside) return;
      const element = document.elementFromPoint(this.pointer.x, this.pointer.y);
      if (!element || this.host.contains(element)) return;
      this.hovered = element.closest('a, button, .glass-card, .hud-card, .layer-tab, .social-pill, .nav-item');
    }

    currentFocusPoint() {
      if (this.hovered && this.hovered.isConnected) {
        const rect = this.hovered.getBoundingClientRect();
        if (rect.width && rect.height) return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      if (this.tourActive && this.target && this.target.isConnected) {
        const rect = this.target.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      if (this.pointer.inside && performance.now() - this.pointer.movedAt < 1600) {
        return { x: this.pointer.x, y: this.pointer.y };
      }
      return { x: innerWidth / 2, y: Math.min(innerHeight * .48, 500) };
    }

    frame(time) {
      if (this.destroyed) return;
      const delta = Math.min(.05, Math.max(0, (time - (this.lastFrame || time)) / 1000));
      this.lastFrame = time;
      this.clock += delta;
      if (this.tourActive) {
        this.stepElapsed += delta * this.speeds[this.speedIndex];
        if (this.stepElapsed >= 3.35) this.advanceTarget();
      }
      this.draw(delta);
      this.frameId = requestAnimationFrame((next) => this.frame(next));
    }

    draw(delta) {
      const ctx = this.context;
      if (!ctx) return;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const focus = this.currentFocusPoint();
      if (this.target && this.target.isConnected && (this.tourActive || this.tourComplete)) this.drawFocus(ctx, this.target);
      if (this.hovered && this.hovered.isConnected) this.drawFocus(ctx, this.hovered, true);

      for (const agent of this.agents) {
        const offset = AGENT_OFFSETS[agent.index];
        const orbit = this.tourActive ? Math.sin(this.clock * 1.3 + agent.index) * 7 : 0;
        const targetX = focus.x + offset[0] + orbit;
        const targetY = focus.y + offset[1] + Math.cos(this.clock * 1.1 + agent.index) * (this.tourActive ? 5 : 0);
        const smooth = 1 - Math.pow(.001, delta);
        agent.x += (targetX - agent.x) * smooth;
        agent.y += (targetY - agent.y) * smooth;
        if (!agent.lastTrail || timeSince(agent.lastTrail) > 34) {
          agent.trail.push({ x: agent.x, y: agent.y });
          if (agent.trail.length > 8) agent.trail.shift();
          agent.lastTrail = performance.now();
        }
        this.drawAgent(ctx, agent);
      }
      this.drawPulses(ctx, delta);
    }

    drawFocus(ctx, element, hover = false) {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom < -20 || rect.top > innerHeight + 20) return;
      const pad = hover ? 5 : 8;
      const pulse = hover ? .75 : .38 + Math.sin(this.clock * 3) * .12;
      const x = Math.max(8, rect.left - pad);
      const y = Math.max(8, rect.top - pad);
      const width = Math.min(innerWidth - x - 8, rect.width + pad * 2);
      const height = Math.min(innerHeight - y - 8, rect.height + pad * 2);
      if (width <= 0 || height <= 0) return;
      ctx.save();
      ctx.strokeStyle = hover ? `rgba(255,255,255,${pulse})` : `rgba(239,68,68,${pulse})`;
      ctx.lineWidth = hover ? 1 : 1.25;
      ctx.setLineDash(hover ? [] : [5, 5]);
      ctx.lineDashOffset = -this.clock * 12;
      ctx.shadowColor = hover ? 'rgba(255,255,255,.2)' : 'rgba(239,68,68,.45)';
      ctx.shadowBlur = hover ? 8 : 14;
      roundedRect(ctx, x, y, width, height, 5);
      ctx.stroke();
      ctx.restore();
    }

    drawAgent(ctx, agent) {
      ctx.save();
      if (agent.trail.length > 1) {
        ctx.beginPath();
        agent.trail.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
        ctx.strokeStyle = agent.index % 2 ? 'rgba(239,68,68,.18)' : 'rgba(255,255,255,.13)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.translate(agent.x, agent.y);
      ctx.rotate(-.15 + Math.sin(this.clock * .8 + agent.index) * .06);
      ctx.shadowColor = agent.index % 2 ? 'rgba(239,68,68,.75)' : 'rgba(0,0,0,.7)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1, 18);
      ctx.lineTo(5.8, 13.5);
      ctx.lineTo(9.3, 22);
      ctx.lineTo(12.8, 20.4);
      ctx.lineTo(9.1, 12.2);
      ctx.lineTo(16.5, 11.8);
      ctx.closePath();
      ctx.fillStyle = AGENT_COLORS[agent.index];
      ctx.fill();
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = agent.index % 2 ? '#9b252b' : '#3b3b40';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.font = '600 8px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textBaseline = 'middle';
      const label = `A${agent.index + 1}`;
      const width = ctx.measureText(label).width + 7;
      ctx.fillStyle = agent.index % 2 ? 'rgba(154,35,42,.9)' : 'rgba(25,25,28,.9)';
      ctx.fillRect(agent.x + 12, agent.y + 10, width, 12);
      ctx.fillStyle = '#f8f8f8';
      ctx.fillText(label, agent.x + 15.5, agent.y + 16);
      ctx.restore();
    }

    drawPulses(ctx, delta) {
      this.pulses = this.pulses.filter((pulse) => pulse.age < .6);
      for (const pulse of this.pulses) {
        pulse.age += delta;
        const progress = pulse.age / .6;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, 8 + progress * 24, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(239,68,68,${(1 - progress) * .6})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    unlockSound() {
      if (!this.soundEnabled) return;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        if (!this.audio) this.audio = new Audio();
        if (this.audio.state === 'suspended') this.audio.resume();
        this.updateSoundControl();
      } catch (_) {}
    }

    playCue(frequency = 440, volume = .05) {
      if (!this.soundEnabled || !this.audio || this.audio.state !== 'running') return;
      try {
        const oscillator = this.audio.createOscillator();
        const gain = this.audio.createGain();
        const now = this.audio.currentTime;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(.0001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, now + .13);
        oscillator.connect(gain);
        gain.connect(this.audio.destination);
        oscillator.start(now);
        oscillator.stop(now + .14);
      } catch (_) {}
    }

    toggleSound() {
      if (this.soundEnabled && !this.audio) this.unlockSound();
      else {
        this.soundEnabled = !this.soundEnabled;
        if (this.soundEnabled) this.unlockSound();
        this.updateSoundControl();
      }
    }

    updateSoundControl() {
      if (!this.soundButton) return;
      const waiting = this.soundEnabled && (!this.audio || this.audio.state !== 'running');
      this.soundButton.textContent = waiting ? 'Tap for sound' : (this.soundEnabled ? 'Sound on' : 'Sound off');
      this.soundButton.title = this.soundEnabled ? 'Sound on (M)' : 'Sound off (M)';
      this.soundButton.setAttribute('aria-pressed', String(this.soundEnabled));
    }

    dismiss(reveal) {
      if (this.destroyed) return;
      this.destroyed = true;
      this.tourActive = false;
      cancelAnimationFrame(this.frameId);
      this.unbind.forEach((unbind) => unbind());
      this.unbind.length = 0;
      if (this.audio) {
        try { this.audio.close(); } catch (_) {}
      }
      this.host.style.setProperty('pointer-events', 'none', 'important');
      this.hud.style.setProperty('pointer-events', 'none', 'important');
      this.host.style.transition = reveal ? 'opacity .6s ease' : 'opacity .22s ease';
      this.host.style.opacity = '0';
      window.setTimeout(() => this.host?.remove(), reveal ? 650 : 240);
    }
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function timeSince(time) {
    return performance.now() - time;
  }

  function start() {
    if (document.querySelector('#portfolio-cursor-tour')) return;
    new PortfolioCursorTour();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
