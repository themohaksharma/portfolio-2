/* Copyright (c) 2026 Mohak Sharma. MIT licensed; see ../licenses/CURSOR-ENGINE-MIT.txt. */
export class SoundController {
  constructor(onChange = () => {}) {
    this.enabled = false;
    this.context = null;
    this.onChange = onChange;
  }

  async toggleFromGesture() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (Audio) {
          this.context ||= new Audio();
          if (this.context.state === 'suspended') await this.context.resume();
        }
      } catch (_) {
        this.enabled = false;
      }
    }
    this.onChange(this.enabled);
    return this.enabled;
  }

  cue(kind = 'step') {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const frequencies = kind === 'complete' ? [523.25, 659.25] : kind === 'click' ? [392] : [440];
    const now = this.context.currentTime;
    for (const [index, frequency] of frequencies.entries()) {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const start = now + index * 0.09;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.035, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.12);
    }
  }

  destroy() {
    this.enabled = false;
    if (this.context) this.context.close().catch(() => {});
    this.context = null;
  }
}
