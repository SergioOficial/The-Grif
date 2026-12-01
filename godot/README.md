# Street Reign — Godot 4 starter

This folder is the new native Godot project. The HTML prototype remains in the repository as a reference; it is not used by this project.

## Open it

1. Install **Godot 4.3 or newer** (standard build, not .NET).
2. Download/clone this repository.
3. In Godot Project Manager choose **Import** and select `godot/project.godot`.
4. Press F6/F5 to run the starter city.

## Current foundation

- 3D city blockout with roads, pavements, buildings, collisions, sky and shadows.
- Blocky, Roblox-inspired avatar built from procedural meshes.
- Avatar creator: nickname, body size, skin tone, shirt color and hat.
- Third-person movement, mouse camera, jump and sprint.
- Solo mode and a basic ENet LAN host/join flow (port UDP 2456, up to 12 players).

## LAN test

1. Both devices must be on the same Wi-Fi/LAN.
2. Export/run the game on the host and choose **HOST LAN GAME**.
3. Find the host's local IPv4 address (for example 192.168.1.10).
4. On the other device enter that IP and choose **JOIN LAN GAME**.
5. Allow UDP port 2456 through the host firewall if required.

The LAN prototype needs real-device testing. For internet multiplayer, use a reachable dedicated server; a private LAN address will not work over the public internet.

## Edit files

- `scripts/main.gd`: city generation, menu, avatar creator and LAN flow.
- `scripts/player.gd`: player movement, third-person camera, avatar model and transform sync.
- `scenes/main.tscn`: main scene.
- `scenes/player.tscn`: player scene.
- `project.godot`: project settings and input map.

## Important next steps

This is a playable foundation, not a finished open-world game. The cars, traffic, missions, inventory, saving, polished avatar assets, touch controls and robust network authority still need development. Do not use the old browser files as Godot assets; import proper GLB/GLTF models and textures into `assets/` as those are created.
