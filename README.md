# Mohak Sharma — Portfolio

A personal portfolio website showcasing software development, artificial intelligence, machine learning, and practical engineering projects.

## Portfolio overview

The site includes a hero introduction, About section, flagship projects, a seven-layer interactive overview, Systems Matrix with category filters, and contact links. The local recovery version loads its original Swarm cursor system through `swarm-init.js`.

### Selected projects

- ShelfWise
- FlowPilot
- MotionAssist Spoon
- Sahayak
- NurtureVR

## Technology stack

This portfolio is a static website built with HTML, CSS, and browser-native JavaScript. It uses CSS animations, Canvas/SVG rendering, and the Web Audio API. It has no framework, package manager dependencies, or environment variables.

## Run locally

Clone the repository and start Python's built-in static file server:

```sh
git clone https://github.com/themohaksharma/portfolio-2.git
cd portfolio-2
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Development


Run the same local server while editing the HTML, CSS, and JavaScript files. Refresh the browser to see changes. No dependency installation is required.

## Production build

There is no separate build command for this static site. Vercel can serve the repository root directly with the **Other** framework preset, no install or build command, and `.` as the output directory.

## Deployment

The intended deployment is a Vercel project connected to the GitHub `main` branch. The deployment and live URL are pending repository and third-party code permission checks.

## Social links

- Instagram: <https://www.instagram.com/themohak/>
- LinkedIn: <https://www.linkedin.com/in/themohaksharma/>
- GitHub: <https://github.com/themohaksharma>

## Cursor system and release restrictions

`swarm-init.js` loads `swarm/swarm.js`, restored from checkpoint `15a943d34859ae61c55257dc12b9cbacc44c58a6`. The original source notice states that upstream has no license and requires written permission before redistribution. This is a local-only restoration; do not push or deploy it publicly without that permission. The newer `cursor-effect.js` and modular `cursor/` implementation are inactive recovery material.

The Swarm source is self-contained and uses browser APIs; it has no imported runtime files, separate shader files, or bundled sound assets. Google Fonts are loaded from their hosted service at runtime.
