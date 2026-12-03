# Dressage Tests

A mobile-first study app that draws a 20×40 m or 20×60 m dressage arena and rides a test so you can learn the pattern before a show. It is plain HTML, CSS, and JavaScript, installs as a progressive web app, and works offline after the first load.

The two built-in rides are original study patterns (center line, circles, a diagonal, and a three-loop serpentine). They are not official FEI or USDF tests.

## Run it locally

Modules and the service worker need a local server, not a `file://` URL.

```bash
npx serve .
```

Open the URL it prints.

## GitHub Pages

Paths are relative, so the app works at `https://<user>.github.io/<repo>/`.

1. Push this folder to the `main` branch. Keep the files at the repository root. There is no build step.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose `main` and `/ (root)`, then save.
5. Open `https://<user>.github.io/<repo>/`.

The first online visit caches the page, scripts, styles, and icons. After that it loads in the arena with no signal. When you ship a change, bump `CACHE` at the top of `sw.js` so phones drop the old files.

## Controls

- **Play / Pause**, **Restart**, and **Previous / Next** step through movements. At the end, Play starts again from A.
- **0.5×, 1×, 1.5×, 2×** scale the clock. Walk, trot, and canter already move at different speeds.
- Drag the timeline to scrub. Ticks mark movement boundaries.
- **Quarter lines** draws the 5 m and 15 m lines.
- **Memory mode** hides the route until the horse has ridden it. A fading trail still shows the last part of the figure.

Keyboard: Space plays and pauses, the arrow keys change movement, Home restarts.

## Add a test

Edit `PATTERN_SPECS` in `tests.js`. Set `arena` to `small` (20×40) or `standard` (20×60). Each movement has a `gait` (`halt`, `walk`, `trot`, or `canter`), the `text` to memorize, and `steps`:

| Step | What it rides |
| --- | --- |
| `['line', 'X']` | Straight line to a letter |
| `['ontoRail', 'C', 'left']` | Leave the center line onto that rein |
| `['rail', 'E']` | Follow the current rein to a perimeter letter |
| `['circle', 20, 'left']` | Circle, diameter in meters, left or right bend |
| `['serpentine', 'C', 3]` | Equal loops from A to C or C to A |
| `['centerline', 'G']` | Turn onto the center line and ride to that letter |

A halt uses `hold` (seconds) and no steps. The file turns steps into normalized waypoints, from `(0, 0)` at the H–C–M corner to `(1, 1)` at the K–A–F corner. Playback never has to change.
