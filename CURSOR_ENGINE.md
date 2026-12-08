# Mohak Portfolio Cursor Engine

> Historical note: this modular implementation is inactive. The local website currently loads the original restricted Swarm system through `swarm-init.js`.

Copyright (c) 2026 Mohak Sharma. The newly authored files under `cursor/` are licensed under the MIT License in `licenses/CURSOR-ENGINE-MIT.txt`.

## Architecture

- `CursorEngine` owns the canvas, frame loop, HUD and lifecycle.
- `CursorAgent` stores each agent's position, velocity, acceleration and short trail.
- `SwarmController` updates the group with independently implemented separation, alignment, cohesion and a soft guide-point force.
- `MotionController` smooths the primary pointer and resolves the current hover, focus or guided target.
- `AnimationTimeline` moves through semantic page targets and can pause, resume, replay or cancel.
- `InteractionController` binds pointer, scroll, keyboard, visibility and HUD events and disposes every listener.
- `SoundController` synthesizes short cues with Web Audio only after the visitor enables sound.
- `AccessibilityController` observes reduced-motion preferences and provides keyboard escape/pause handling.

## Tuning

Change the default desktop/mobile agent count in `CursorEngine.agentCount()`. Flocking weights, neighborhood radii, separation distance and maximum speed are in `SwarmController.update()`. The timeline selectors, labels and step duration are in `AnimationTimeline.js`. It currently targets existing semantic selectors; add a selector only when the portfolio already has the corresponding element.

The HUD sound control starts off. A visitor must activate it before audio can play. `SoundController.cue()` contains synthesized tones and accepts `step`, `complete` and `click` cues.

## Runtime, accessibility and performance

The engine uses browser-native ES modules, Canvas 2D and Web Audio; it adds no npm dependencies. The canvas and host never receive pointer events; only the small controls do. Close or Escape destroys the loop, audio context and listeners. The loop is suspended while the document is hidden. Reduced-motion preference skips automatic movement and tour start. `?cursor=off` disables the engine; `?cursor=on` lets a visitor explicitly opt in despite reduced motion. The legacy `?swarm=off` query remains supported for existing local links.

## Running

Run `python3 -m http.server 4173` from the project root and visit `http://localhost:4173/`. This static website has no separate build step.

## Dependency and asset record

The new engine has no third-party runtime dependencies or bundled sound assets. It uses built-in browser APIs. The website loads its typefaces from Google Fonts at runtime; those files are not bundled by this engine. The portrait is supplied by Mohak Sharma.

The website currently loads `swarm/swarm.js` through its original `swarm-init.js` integration. The original notice restricts redistribution absent written permission. This MIT notice applies only to the inactive files under `cursor/`; it does not license the Swarm source, portfolio, portrait, fonts or other assets. Do not publish this local recovery version without written permission.
