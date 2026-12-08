/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
export class InteractionController {
  constructor({ engine, motion, timeline, sound, controls }) {
    this.engine = engine;
    this.motion = motion;
    this.timeline = timeline;
    this.sound = sound;
    this.controls = controls;
    this.listeners = [];
    this.bind(window, 'pointermove', (event) => motion.setPointer(event), { passive: true });
    this.bind(window, 'pointerdown', (event) => {
      motion.setPointer(event);
      motion.setDown(true);
      if (motion.hovered) sound.cue('click');
    }, { passive: true });
    this.bind(window, 'pointerup', () => motion.setDown(false), { passive: true });
    this.bind(document, 'pointerover', (event) => motion.setHovered(this.interactiveTarget(event.target)), { passive: true });
    this.bind(document, 'pointerout', (event) => {
      if (!event.relatedTarget || !this.interactiveTarget(event.relatedTarget)) motion.setHovered(null);
    }, { passive: true });
    this.bind(document, 'focusin', (event) => motion.setFocused(this.interactiveTarget(event.target)), true);
    this.bind(document, 'focusout', () => motion.setFocused(null), true);
    this.bind(window, 'resize', () => engine.resize(), { passive: true });
    this.bind(window, 'scroll', () => engine.refreshTargetBounds(), { passive: true });
    this.bind(window, 'wheel', () => timeline.pause(), { passive: true, once: false });
    this.bind(window, 'touchstart', () => timeline.pause(), { passive: true });
    this.bind(document, 'visibilitychange', () => engine.setVisible(!document.hidden));
    this.bind(controls, 'click', (event) => this.onControl(event));
  }

  bind(target, type, callback, options) {
    target.addEventListener(type, callback, options);
    this.listeners.push(() => target.removeEventListener(type, callback, options));
  }

  interactiveTarget(node) {
    if (!(node instanceof Element)) return null;
    return node.closest('a, button, [role="tab"], .glass-card, .bento-card, .layer-tab, .nav-item');
  }

  onControl(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action } = button.dataset;
    if (action === 'close') this.engine.destroy();
    if (action === 'sound') this.sound.toggleFromGesture();
    if (action === 'tour') {
      if (this.timeline.running) this.timeline.pause();
      else this.timeline.resume();
    }
    if (action === 'speed') this.engine.cycleSpeed();
    if (action === 'replay') this.timeline.replay();
  }

  destroy() {
    this.listeners.splice(0).forEach((remove) => remove());
  }
}
