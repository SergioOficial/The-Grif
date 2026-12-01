# STREET REIGN

A mobile-first 3D open-world city action game prototype, built for modern browsers with Three.js.

## Play locally
Serve this folder with any static web server and open `index.html`. The 3D engine loads Three.js as an ES module from jsDelivr, so an internet connection is required on first load.

## Controls
- **WASD / Arrow keys:** move
- **E:** enter or leave a nearby vehicle
- **Shift:** run
- **Touch:** left virtual stick, ACTION and RUN buttons
- **Pause:** top-right button

## 3D prototype
- Third-person 3D camera and explorable city grid
- Procedurally built 3D buildings, streets, sidewalks, streetlights and trees
- 3D player character and three drivable cars
- Floating job markers and cash rewards
- Mobile touch controls and keyboard support
- Responsive HUD and pause screen

## Project structure
- `index.html` — game page and HUD
- `style.css` — responsive interface and touch controls
- `game3d.js` — Three.js 3D game engine
- `game.js` — previous 2D prototype, retained as a reference
- `assets/` — original SVG identity and art assets

## Publish on the web
This is a static HTML/CSS/JavaScript project. It can be hosted on GitHub Pages or any static hosting provider. No backend is required for this prototype.

For GitHub Pages: open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save.


## Native Godot version

The project is moving to **Godot 4** for the native 3D game. The starter project is in [`godot/`](https://github.com/SergioOficial/The-Grif/tree/main/godot): open `godot/project.godot` with Godot 4.3+. It includes a blockout city, a Roblox-inspired avatar creator, third-person controls, solo mode and an early LAN host/join prototype. The browser build remains in the repository as a legacy prototype and reference.
