# Velocity Circuit

A single-screen, four-level arcade racer built with HTML, CSS, and native JavaScript modules. It uses no build tools or third-party dependencies.

## Run

Open `index.html` in a modern browser. If your browser blocks ES modules from local files, serve this folder with any static HTTP server and open its local URL.

## Controls

- **W / Up:** accelerate
- **S / Down:** brake and reverse
- **A / Left, D / Right:** steer
- **P / Escape:** pause or resume
- **R:** restart the current circuit
- **Enter / Space:** start, continue, or resume
- On the title screen, use **Left / Right** to select a track or click the track controls and Start Race.

Stay on the asphalt and cross the checkered start line to finish each lap. Complete four circuits to win.

## Project layout

- `index.html`, `style.css`: accessible page shell and responsive 5:3 game frame
- `game.js`: application bootstrap
- `src/engine.js`: fixed-step game loop and high-DPI canvas scaling
- `src/game.js`: state machine, controls, race physics, and level progression
- `src/input.js`: keyboard and pointer input
- `src/assets.js`: asynchronous image asset loader
- `src/levels.js`: track definitions and shared track geometry helpers
- `src/renderer.js`: canvas drawing for tracks, cars, HUD, and screens
- `assets/flag.svg`: local title-screen artwork
