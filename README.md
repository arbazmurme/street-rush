# STREET RUSH — 3D Browser Racing Game

A complete, playable 3D car racing game built with **React**, **Vite**, **Three.js**, **React Three Fiber**, **@react-three/drei**, **Rapier Physics (@react-three/rapier)**, **Zustand**, **Howler.js**, and **Node.js + Express**.

## Features

- **4 Playable Sports Cars**: `APEX GT-R`, `SPECTER V10`, `KAZE RS-86`, and `TITAN SRT-X` with sculpted PBR bodies, clearcoat paint, animated wheels, steering, brake lights, nitro exhaust cones, and suspension lean.
- **Rapier Physics Vehicle Controller**: Speed-sensitive steering, lateral grip & handbrake drifting, 6-speed automatic gear shifting, nitro boost, real-time collisions, and vehicle reset (`R`).
- **Continuous Highway & Traffic Pool**: Endless 4-lane asphalt highway with procedural textures, city skyscrapers, streetlights, guardrails, and object-pooled AI traffic vehicles with near-miss detection.
- **3 Camera Modes (`C`)**: Third-person Chase Camera (with speed-based FOV & collision shake), Hood Camera, and Cockpit Camera.
- **4 Single-Player Game Modes**:
  - **Free Drive**: Open highway cruising.
  - **Time Trial**: 90-second high-speed sprint.
  - **Traffic Challenge**: Dense traffic with 3-collision hull limit and near-miss combos.
  - **Checkpoint Racing**: 10-gate highway rush with bonus time per gate.
- **Garage & Upgrades**: Customize body paint, alloy rim finishes, GT carbon wing, neon underglow, and upgrade Engine, Nitro, and Suspension using earned credits.
- **Procedural Audio Engine**: RPM-reactive multi-harmonic engine sound, gear-shift blowoff, tire screech, nitro whoosh, collision impact, and synthwave background pulse.

## Controls

| Key | Action |
|---|---|
| `W` / `↑` | Accelerate |
| `S` / `↓` | Brake / Reverse |
| `A` / `←` | Steer Left |
| `D` / `→` | Steer Right |
| `Space` | Handbrake / Drift |
| `Shift` | Nitro Boost |
| `C` | Switch Camera |
| `R` | Reset Vehicle |
| `Esc` | Pause / Resume |

Mobile/touch controls are included automatically on touch devices or via Settings.

## Running Locally

```bash
cd street-rush
npm install
npm run dev
```

Optionally start the Express persistence API in a second terminal:

```bash
npm run server
```

## Production Build

```bash
npm run build
npm run preview
```
