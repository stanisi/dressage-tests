import { TESTS, arenaGeometry } from './tests.js';

const SPEEDS = { walk: 1.55, trot: 3.4, canter: 5.0 };
const GAIT_COLOR = {
  halt: '#6b645c',
  walk: '#2a7a46',
  trot: '#1d5eae',
  canter: '#d86512',
};
const TRAIL_SECONDS = 26;
const TRAIL_STEP = 0.08;

const arenaCanvas = document.querySelector('#arena');
const ctx = arenaCanvas.getContext('2d');
const testSelect = document.querySelector('#testSelect');
const testMeta = document.querySelector('#testMeta');
const blurb = document.querySelector('#blurb');
const movNum = document.querySelector('#movNum');
const movOf = document.querySelector('#movOf');
const gaitBadge = document.querySelector('#gaitBadge');
const movText = document.querySelector('#movText');
const cardAccent = document.querySelector('#cardAccent');
const ticks = document.querySelector('#ticks');
const scrubber = document.querySelector('#scrubber');
const playButton = document.querySelector('#play');
const clock = document.querySelector('#clock');
const memoryButton = document.querySelector('#memory');
const memoryNote = document.querySelector('#memoryNote');
const quartersButton = document.querySelector('#quarters');
const arenaButtons = document.querySelector('.arena-seg');
const speedButtons = document.querySelector('.speeds');

const state = {
  testId: TESTS[0].id,
  runtime: null,
  geometry: null,
  time: 0,
  playing: false,
  speed: 1,
  memory: false,
  quarters: false,
  scrubbing: false,
  movementId: '',
};

const view = {
  width: 0,
  height: 0,
  pad: 32,
  ox: 0,
  oy: 0,
  aw: 0,
  ah: 0,
  length: 40,
};

const horsePose = blankPose();
const trailPose = blankPose();
const scratchPose = blankPose();
let lastFrame = performance.now();

boot();

function boot() {
  for (const test of TESTS) {
    const option = document.createElement('option');
    option.value = test.id;
    option.textContent = `${test.name} · ${test.arenaLabel}`;
    option.title = test.blurb;
    testSelect.appendChild(option);
  }

  testSelect.addEventListener('change', () => selectTest(testSelect.value));
  arenaButtons.addEventListener('click', (event) => {
    const arena = event.target.closest('button')?.dataset.arena;
    if (!arena) return;
    const current = currentTest();
    if (current.arena === arena) return;
    const next = TESTS.find((test) => test.arena === arena);
    if (next) selectTest(next.id);
  });
  speedButtons.addEventListener('click', (event) => {
    const speed = Number(event.target.closest('button')?.dataset.speed);
    if (!speed) return;
    state.speed = speed;
    setPressed(speedButtons, (button) => Number(button.dataset.speed) === speed);
  });

  document.querySelector('#play').addEventListener('click', togglePlay);
  document.querySelector('#prev').addEventListener('click', previousMovement);
  document.querySelector('#next').addEventListener('click', nextMovement);
  document.querySelector('#restart').addEventListener('click', restart);
  memoryButton.addEventListener('click', () => {
    state.memory = !state.memory;
    memoryButton.setAttribute('aria-pressed', String(state.memory));
    memoryNote.hidden = !state.memory;
  });
  quartersButton.addEventListener('click', () => {
    state.quarters = !state.quarters;
    quartersButton.setAttribute('aria-pressed', String(state.quarters));
  });

  scrubber.addEventListener('pointerdown', () => { state.scrubbing = true; });
  window.addEventListener('pointerup', () => { state.scrubbing = false; });
  scrubber.addEventListener('pointercancel', () => { state.scrubbing = false; });
  scrubber.addEventListener('input', () => {
    state.time = (Number(scrubber.value) / 10000) * state.runtime.duration;
    refreshReadout();
  });

  window.addEventListener('keydown', onKey);

  const observer = new ResizeObserver(() => resize());
  observer.observe(arenaCanvas.parentElement);
  selectTest(state.testId);
  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((error) => {
        console.warn('Service worker was not registered.', error);
      });
    });
  }
}

function selectTest(id) {
  state.testId = id;
  state.runtime = compileRuntime(currentTest());
  state.geometry = arenaGeometry(currentTest().arena);
  state.time = 0;
  state.playing = false;
  state.movementId = '';
  testSelect.value = id;
  testMeta.textContent = `${currentTest().level} · ${currentTest().arenaLabel}`;
  blurb.textContent = currentTest().blurb;
  setPressed(arenaButtons, (button) => button.dataset.arena === currentTest().arena);
  renderTicks();
  updatePlayButton();
  resize();
  refreshReadout();
}

function compileRuntime(test) {
  let cursor = 0;
  const movements = test.movements.map((movement) => {
    const meters = movement.waypoints.map((point) => ({
      x: point.x * 20,
      y: (1 - point.y) * test.length,
    }));
    const cum = [0];
    for (let i = 1; i < meters.length; i += 1) {
      const dx = meters[i].x - meters[i - 1].x;
      const dy = meters[i].y - meters[i - 1].y;
      cum.push(cum[i - 1] + Math.hypot(dx, dy));
    }
    const distance = cum[cum.length - 1];
    const duration = movement.gait === 'halt'
      ? (movement.hold || 4)
      : distance / SPEEDS[movement.gait];
    const start = cursor;
    cursor += duration;
    return {
      ...movement,
      meters,
      cum,
      distance,
      duration,
      start,
      end: cursor,
    };
  });
  return { duration: cursor, movements };
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  if (state.playing && !state.scrubbing) {
    state.time = Math.min(state.runtime.duration, state.time + dt * state.speed);
    if (state.time >= state.runtime.duration) {
      state.playing = false;
      updatePlayButton();
    }
    refreshReadout();
  }
  draw();
  requestAnimationFrame(frame);
}

function resize() {
  if (!state.geometry) return;
  const rect = arenaCanvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  arenaCanvas.width = Math.round(width * dpr);
  arenaCanvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  view.width = width;
  view.height = height;
  view.length = state.geometry.length;
  view.pad = Math.max(28, Math.min(42, Math.round(Math.min(width, height) * 0.07)));
  const availW = width - view.pad * 2;
  const availH = height - view.pad * 2;
  let arenaW = availH * (20 / view.length);
  let arenaH = availH;
  if (arenaW > availW) {
    arenaW = availW;
    arenaH = arenaW * (view.length / 20);
  }
  view.aw = arenaW;
  view.ah = arenaH;
  view.ox = (width - arenaW) / 2;
  view.oy = (height - arenaH) / 2;
}

function draw() {
  if (!state.geometry || view.aw < 8 || view.ah < 8) return;
  poseAt(state.runtime, state.time, horsePose);
  ctx.clearRect(0, 0, view.width, view.height);
  ctx.fillStyle = '#d5e2d4';
  ctx.fillRect(0, 0, view.width, view.height);

  const sand = ctx.createLinearGradient(0, view.oy, 0, view.oy + view.ah);
  sand.addColorStop(0, '#edd9b0');
  sand.addColorStop(1, '#e4cb96');
  ctx.fillStyle = sand;
  ctx.fillRect(view.ox, view.oy, view.aw, view.ah);

  drawCenterLine();
  if (state.quarters) drawQuarterLines();
  drawFence();
  if (!state.memory) drawRoute();
  drawTrail();
  drawMarkers();

  poseAt(state.runtime, state.time, horsePose);
  const screen = toScreen(horsePose.x, horsePose.y);
  drawHorse(screen.x, screen.y, Math.atan2(-horsePose.hy, horsePose.hx));
}

function drawCenterLine() {
  const top = toScreen(10, view.length);
  const bottom = toScreen(10, 0);
  ctx.strokeStyle = 'rgba(90, 68, 40, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(bottom.x, bottom.y);
  ctx.stroke();
}

function drawQuarterLines() {
  ctx.save();
  ctx.strokeStyle = 'rgba(90, 68, 40, 0.38)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 7]);
  for (const meter of [5, 15]) {
    const top = toScreen(meter, view.length);
    const bottom = toScreen(meter, 0);
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bottom.x, bottom.y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRoute() {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash([]);
  for (const movement of state.runtime.movements) {
    const active = movement.id === horsePose.movement?.id;
    const past = movement.end <= state.time + 0.001 && !active;
    ctx.globalAlpha = active ? 0.95 : past ? 0.28 : 0.48;
    ctx.strokeStyle = GAIT_COLOR[movement.gait];
    ctx.lineWidth = active ? 3.25 : 2.25;
    if (movement.gait === 'halt' || movement.meters.length < 2) {
      const point = toScreen(movement.meters[0].x, movement.meters[0].y);
      ctx.fillStyle = GAIT_COLOR.halt;
      ctx.fillRect(point.x - 3.5, point.y - 3.5, 7, 7);
      continue;
    }
    ctx.beginPath();
    const first = toScreen(movement.meters[0].x, movement.meters[0].y);
    ctx.moveTo(first.x, first.y);
    for (let i = 1; i < movement.meters.length; i += 1) {
      const point = toScreen(movement.meters[i].x, movement.meters[i].y);
      ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawTrail() {
  const start = Math.max(0, state.time - TRAIL_SECONDS);
  for (let time = start; time <= state.time; time += TRAIL_STEP) {
    poseAt(state.runtime, time, trailPose);
    if (trailPose.movement.gait === 'halt') continue;
    const age = (state.time - time) / TRAIL_SECONDS;
    const alpha = (1 - age) * (1 - age);
    if (alpha < 0.03) continue;
    const point = toScreen(trailPose.x, trailPose.y);
    ctx.fillStyle = withAlpha(GAIT_COLOR[trailPose.movement.gait], alpha * 0.9);
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFence() {
  ctx.strokeStyle = '#f7f4ee';
  ctx.lineWidth = 5;
  ctx.strokeRect(view.ox, view.oy, view.aw, view.ah);
  ctx.strokeStyle = '#2c2824';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(view.ox, view.oy, view.aw, view.ah);
  ctx.strokeStyle = 'rgba(44, 40, 36, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(view.ox + 3, view.oy + 3, view.aw - 6, view.ah - 6);
}

function drawMarkers() {
  const letterSize = Math.max(11, Math.min(15, view.aw / 14));
  const centerSize = Math.max(10, letterSize - 2);
  for (const marker of state.geometry.markers) {
    const point = toScreen(marker.x, marker.y);
    if (marker.kind === 'center') {
      ctx.fillStyle = '#8a7356';
      ctx.beginPath();
      ctx.arc(point.x, point.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const dir = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }[marker.side];
      ctx.strokeStyle = '#2c2824';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
      ctx.lineTo(point.x + dir[0] * 7, point.y + dir[1] * 7);
      ctx.stroke();
    }

    const gap = marker.kind === 'center' ? 8 : Math.max(13, view.pad * 0.42);
    let x = point.x;
    let y = point.y;
    ctx.font = `700 ${marker.kind === 'center' ? centerSize : letterSize}px "Segoe UI", system-ui, sans-serif`;
    if (marker.side === 'n') {
      x = point.x;
      y = point.y - gap;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
    } else if (marker.side === 's') {
      y = point.y + gap;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
    } else if (marker.side === 'w') {
      x = point.x - gap;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
    } else if (marker.side === 'e') {
      x = point.x + gap;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
    } else {
      x = point.x + gap;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = marker.kind === 'center' ? 'rgba(237, 217, 176, 0.9)' : 'rgba(213, 226, 212, 0.9)';
    ctx.strokeText(marker.id, x, y);
    ctx.fillStyle = marker.kind === 'center' ? '#5e5142' : '#1c2822';
    ctx.fillText(marker.id, x, y);
  }
}

function drawHorse(x, y, angle) {
  const pxPerMeter = view.aw / 20;
  const scale = Math.min(2.5, Math.max(0.95, (pxPerMeter * 2.6) / 22));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 252, 247, 0.95)';
  ctx.beginPath();
  ctx.ellipse(-0.6, 0, 8.4, 3.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(50, 36, 18, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 8, 3.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1c14';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7.2, 0.2);
  ctx.quadraticCurveTo(-12, -2.4, -12.4, 2.4);
  ctx.stroke();
  ctx.fillStyle = '#4a3428';
  ctx.beginPath();
  ctx.ellipse(-3.2, 0, 4.4, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1.4, 0, 5, 2.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4.2, -1.1);
  ctx.quadraticCurveTo(7.4, -3.4, 9.3, -1);
  ctx.quadraticCurveTo(8.2, 1.5, 5.1, 1.45);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10.5, -0.45, 2.35, 1.45, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9.4, -1.7);
  ctx.lineTo(9.7, -3.6);
  ctx.lineTo(10.9, -1.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 230, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0.6, -0.8, 2.5, 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function poseAt(runtime, time, out) {
  const movement = movementAt(runtime, time);
  const local = Math.min(Math.max(time - movement.start, 0), movement.duration);
  out.movement = movement;
  if (movement.gait === 'halt' || movement.distance < 0.05) {
    out.x = movement.meters[0].x;
    out.y = movement.meters[0].y;
    out.hx = movement.heading.x;
    out.hy = movement.heading.y;
    return out;
  }
  const distance = (local / movement.duration) * movement.distance;
  pointAlong(movement, distance, out);
  let dx = 0;
  let dy = 0;
  if (distance + 0.35 <= movement.distance) {
    pointAlong(movement, distance + 0.35, scratchPose);
    dx = scratchPose.x - out.x;
    dy = scratchPose.y - out.y;
  } else {
    pointAlong(movement, Math.max(0, distance - 0.35), scratchPose);
    dx = out.x - scratchPose.x;
    dy = out.y - scratchPose.y;
  }
  const length = Math.hypot(dx, dy);
  if (length < 0.001) {
    out.hx = movement.heading.x;
    out.hy = movement.heading.y;
  } else {
    out.hx = dx / length;
    out.hy = dy / length;
  }
  return out;
}

function pointAlong(movement, distance, out) {
  const { meters, cum } = movement;
  if (meters.length === 1 || distance <= 0) {
    out.x = meters[0].x;
    out.y = meters[0].y;
    return out;
  }
  let lo = 1;
  let hi = cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] < distance) lo = mid + 1;
    else hi = mid;
  }
  const span = cum[lo] - cum[lo - 1] || 1;
  const blend = Math.min(1, Math.max(0, (distance - cum[lo - 1]) / span));
  out.x = meters[lo - 1].x + (meters[lo].x - meters[lo - 1].x) * blend;
  out.y = meters[lo - 1].y + (meters[lo].y - meters[lo - 1].y) * blend;
  return out;
}

function movementAt(runtime, time) {
  const list = runtime.movements;
  if (time >= list[list.length - 1].end) return list[list.length - 1];
  let lo = 0;
  let hi = list.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (time >= list[mid].end) lo = mid + 1;
    else hi = mid;
  }
  return list[lo];
}

function toScreen(meterX, meterY) {
  return {
    x: view.ox + (meterX / 20) * view.aw,
    y: view.oy + ((view.length - meterY) / view.length) * view.ah,
  };
}

function togglePlay() {
  if (!state.playing && state.time >= state.runtime.duration - 0.05) state.time = 0;
  state.playing = !state.playing;
  updatePlayButton();
  refreshReadout();
}

function restart() {
  state.time = 0;
  state.playing = false;
  updatePlayButton();
  refreshReadout();
}

function previousMovement() {
  const movement = movementAt(state.runtime, state.time);
  const into = state.time - movement.start;
  if (into > 0.8) state.time = movement.start;
  else state.time = state.runtime.movements[movement.movementNumber - 2]?.start ?? 0;
  refreshReadout();
}

function nextMovement() {
  const movement = movementAt(state.runtime, state.time);
  const next = state.runtime.movements[movement.movementNumber];
  state.time = next ? next.start : state.runtime.duration;
  refreshReadout();
}

function refreshReadout() {
  const movement = movementAt(state.runtime, state.time);
  if (movement.id !== state.movementId) {
    state.movementId = movement.id;
    movNum.textContent = String(movement.movementNumber);
    movOf.textContent = `of ${state.runtime.movements.length}`;
    gaitBadge.textContent = labelGait(movement.gait);
    gaitBadge.dataset.gait = movement.gait;
    movText.textContent = movement.text;
    cardAccent.style.background = GAIT_COLOR[movement.gait];
  }
  if (!state.scrubbing) {
    const ratio = state.runtime.duration ? state.time / state.runtime.duration : 0;
    scrubber.value = String(Math.round(ratio * 10000));
  }
  scrubber.style.setProperty('--progress', `${(Number(scrubber.value) / 10000) * 100}%`);
  clock.textContent = `${formatTime(state.time)} / ${formatTime(state.runtime.duration)}`;
}

function renderTicks() {
  ticks.replaceChildren();
  for (const movement of state.runtime.movements) {
    if (movement.movementNumber === 1) continue;
    const tick = document.createElement('span');
    tick.style.left = `${(movement.start / state.runtime.duration) * 100}%`;
    tick.title = `Movement ${movement.movementNumber}`;
    ticks.appendChild(tick);
  }
}

function updatePlayButton() {
  playButton.setAttribute('aria-label', state.playing ? 'Pause' : 'Play');
  playButton.querySelector('.icon-play').hidden = state.playing;
  playButton.querySelector('.icon-pause').hidden = !state.playing;
}

function onKey(event) {
  const tag = event.target.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (event.code === 'Space') {
    event.preventDefault();
    togglePlay();
  } else if (event.code === 'ArrowRight') {
    event.preventDefault();
    nextMovement();
  } else if (event.code === 'ArrowLeft') {
    event.preventDefault();
    previousMovement();
  } else if (event.key === 'Home') {
    restart();
  }
}

function setPressed(container, predicate) {
  for (const button of container.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', predicate(button) ? 'true' : 'false');
  }
}

function currentTest() {
  return TESTS.find((test) => test.id === state.testId) ?? TESTS[0];
}

function labelGait(gait) {
  return gait.charAt(0).toUpperCase() + gait.slice(1);
}

function formatTime(seconds) {
  const whole = Math.max(0, Math.round(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function withAlpha(hex, alpha) {
  const value = Number.parseInt(hex.slice(1), 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function blankPose() {
  return { x: 10, y: 0, hx: 0, hy: 1, movement: null };
}
