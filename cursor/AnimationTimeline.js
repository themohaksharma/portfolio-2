/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
const DEFAULT_STEPS = [
  { selector: '.hero-name', label: 'Introduction' },
  { selector: '.hero-role-pill', label: 'Focus' },
  { selector: '#about .section-title', label: 'About' },
  { selector: '#featured-project', label: 'Featured work' },
  { selector: '.layer-tab', label: 'Technical areas' },
  { selector: '#projects .section-title', label: 'Project matrix' },
  { selector: '.bento-card', label: 'Selected project' },
  { selector: '#contact .contact-title', label: 'Contact' },
  { selector: '#contact .social-links-row', label: 'Social links' },
];

export class AnimationTimeline {
  constructor({ onStep, onState, duration = 2.6 } = {}) {
    this.steps = DEFAULT_STEPS;
    this.onStep = onStep || (() => {});
    this.onState = onState || (() => {});
    this.duration = duration;
    this.index = -1;
    this.elapsed = 0;
    this.running = false;
    this.complete = false;
    this.current = null;
  }

  collect() {
    const found = [];
    for (const step of this.steps) {
      const candidates = [...document.querySelectorAll(step.selector)];
      const target = candidates.find((el) => {
        if (el.matches('.layer-tab') && el.dataset.layer !== '1') return false;
        if (el.matches('.bento-card') && el.dataset.project !== 'shelfwise') return false;
        return el.getClientRects().length > 0;
      });
      if (target && !found.some((item) => item.target === target)) found.push({ ...step, target });
    }
    return found;
  }

  start() {
    this.items = this.collect();
    if (!this.items.length) return false;
    this.index = -1;
    this.elapsed = 0;
    this.complete = false;
    this.running = true;
    this.advance();
    this.onState('running');
    return true;
  }

  advance() {
    this.index++;
    if (this.index >= this.items.length) {
      this.running = false;
      this.complete = true;
      this.current = null;
      this.onStep(null, this.index, this.items.length);
      this.onState('complete');
      return;
    }
    this.elapsed = 0;
    this.current = this.items[this.index];
    this.current.target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    this.onStep(this.current.target, this.index, this.items.length, this.current.label);
  }

  update(dt, speed = 1) {
    if (!this.running) return;
    this.elapsed += dt * speed;
    if (this.elapsed >= this.duration) this.advance();
  }

  pause() {
    if (!this.running) return;
    this.running = false;
    this.onState('paused');
  }

  resume() {
    if (this.complete) return this.replay();
    if (!this.items?.length) return this.start();
    this.running = true;
    this.onState('running');
  }

  replay() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return this.start();
  }

  cancel() {
    this.running = false;
    this.onState('paused');
  }
}
