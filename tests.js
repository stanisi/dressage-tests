/**
 * Dressage study patterns.
 *
 * Coordinates inside this file are meters:
 *   x = 0 on the H–E–K rail, 20 on the M–B–F rail
 *   y = 0 at A, arena length at C
 *
 * Exported waypoints are normalized for the renderer:
 *   (0, 0) top-left corner of the H–C–M end
 *   (1, 1) bottom-right corner of the K–A–F end
 *
 * These are original study patterns for learning arena geometry.
 * They are not official FEI or USDF tests.
 *
 * Add a test by appending a spec to PATTERN_SPECS. Each movement is a gait,
 * the words the rider memorizes, and a short list of steps. The compiler
 * turns steps into waypoints; the drawing code never changes.
 *
 * Steps:
 *   ['line', 'X']            straight line to a letter
 *   ['ontoRail', 'C', 'left'] turn off the center line onto that rein
 *   ['rail', 'E']            follow the current rein to a perimeter letter
 *   ['circle', 20, 'left']   circle diameter in meters, left or right bend
 *   ['serpentine', 'C', 3]   equal loops from A or C to the other end
 *   ['centerline', 'G']      ride forward and turn up or down the center line
 */

const WIDTH = 20;
const CORNER_R = 6;
const CONNECT_R = 4; // half-width minus the corner radius

export const GAITS = ['halt', 'walk', 'trot', 'canter'];

const PATTERN_SPECS = [
  {
    id: 'foundation-40',
    name: 'Foundation Pattern',
    level: 'Intro & Training study',
    arena: 'small',
    blurb: 'Center line, 20 m circles both ways, a diagonal, and a three-loop serpentine.',
    start: { at: 'A', heading: [0, 1] },
    movements: [
      {
        gait: 'trot',
        text: 'A: Enter at working trot. Proceed down the center line to X.',
        steps: [['line', 'X']],
      },
      {
        gait: 'halt',
        hold: 4,
        text: 'X: Halt. Salute.',
        steps: [],
      },
      {
        gait: 'trot',
        text: 'X: Proceed at working trot. C: Track left to E.',
        steps: [['ontoRail', 'C', 'left'], ['rail', 'E']],
      },
      {
        gait: 'trot',
        text: 'E: Circle left 20 meters.',
        steps: [['circle', 20, 'left']],
      },
      {
        gait: 'canter',
        text: 'E: Working canter, left lead. Continue to A.',
        steps: [['rail', 'A']],
      },
      {
        gait: 'trot',
        text: 'A: Working trot. F–X–H: Change rein across the diagonal.',
        steps: [['rail', 'F'], ['line', 'H']],
      },
      {
        gait: 'trot',
        text: 'H: Working trot. C: Track right to B.',
        steps: [['rail', 'B']],
      },
      {
        gait: 'trot',
        text: 'B: Circle right 20 meters.',
        steps: [['circle', 20, 'right']],
      },
      {
        gait: 'walk',
        text: 'B: Working walk to A.',
        steps: [['rail', 'A']],
      },
      {
        gait: 'trot',
        text: 'A: Serpentine of three equal loops to C.',
        steps: [['serpentine', 'C', 3]],
      },
      {
        gait: 'trot',
        text: 'C: Working trot. A: Turn down the center line to X.',
        steps: [['centerline', 'X']],
      },
      {
        gait: 'halt',
        hold: 4,
        text: 'X: Halt. Salute.',
        steps: [],
      },
    ],
  },
  {
    id: 'first-level-60',
    name: 'First Level Pattern',
    level: 'First & Second Level study',
    arena: 'standard',
    blurb: '15 m and 10 m circles, diagonal change, serpentine the width of the arena, halt at G.',
    start: { at: 'A', heading: [0, 1] },
    movements: [
      {
        gait: 'trot',
        text: 'A: Enter at working trot. Proceed down the center line to X.',
        steps: [['line', 'X']],
      },
      {
        gait: 'halt',
        hold: 4,
        text: 'X: Halt. Salute.',
        steps: [],
      },
      {
        gait: 'trot',
        text: 'X: Proceed at working trot. C: Track left to E.',
        steps: [['ontoRail', 'C', 'left'], ['rail', 'E']],
      },
      {
        gait: 'trot',
        text: 'E: Circle left 15 meters.',
        steps: [['circle', 15, 'left']],
      },
      {
        gait: 'trot',
        text: 'E: Straight ahead to V.',
        steps: [['rail', 'V']],
      },
      {
        gait: 'trot',
        text: 'V: Circle left 10 meters.',
        steps: [['circle', 10, 'left']],
      },
      {
        gait: 'canter',
        text: 'V: Working canter, left lead. Continue to A.',
        steps: [['rail', 'A']],
      },
      {
        gait: 'trot',
        text: 'A: Working trot. F–X–H: Change rein across the diagonal.',
        steps: [['rail', 'F'], ['line', 'H']],
      },
      {
        gait: 'trot',
        text: 'H: Working trot. C: Track right to B.',
        steps: [['rail', 'B']],
      },
      {
        gait: 'trot',
        text: 'B: Circle right 15 meters.',
        steps: [['circle', 15, 'right']],
      },
      {
        gait: 'trot',
        text: 'B: Straight ahead to P.',
        steps: [['rail', 'P']],
      },
      {
        gait: 'trot',
        text: 'P: Circle right 10 meters.',
        steps: [['circle', 10, 'right']],
      },
      {
        gait: 'walk',
        text: 'P: Working walk to A.',
        steps: [['rail', 'A']],
      },
      {
        gait: 'trot',
        text: 'A: Serpentine of three equal loops, the width of the arena, to C.',
        steps: [['serpentine', 'C', 3]],
      },
      {
        gait: 'trot',
        text: 'C: Working trot. A: Turn down the center line to G.',
        steps: [['centerline', 'G']],
      },
      {
        gait: 'halt',
        hold: 4,
        text: 'G: Halt. Salute.',
        steps: [],
      },
    ],
  },
];

export function arenaGeometry(arena) {
  const length = arena === 'small' ? 40 : 60;
  const markers = [
    marker('A', 10, 0, 'rail', 's'),
    marker('K', 0, 6, 'rail', 'w'),
    marker('F', WIDTH, 6, 'rail', 'e'),
    marker('D', 10, 6, 'center', 'c'),
    marker('E', 0, length === 60 ? 30 : 20, 'rail', 'w'),
    marker('B', WIDTH, length === 60 ? 30 : 20, 'rail', 'e'),
    marker('X', 10, length / 2, 'center', 'c'),
    marker('H', 0, length - 6, 'rail', 'w'),
    marker('M', WIDTH, length - 6, 'rail', 'e'),
    marker('G', 10, length - 6, 'center', 'c'),
    marker('C', 10, length, 'rail', 'n'),
  ];

  if (length === 60) {
    markers.push(
      marker('V', 0, 18, 'rail', 'w'),
      marker('P', WIDTH, 18, 'rail', 'e'),
      marker('L', 10, 18, 'center', 'c'),
      marker('S', 0, 42, 'rail', 'w'),
      marker('R', WIDTH, 42, 'rail', 'e'),
      marker('I', 10, 42, 'center', 'c'),
    );
  }

  const byId = Object.fromEntries(markers.map((item) => [item.id, item]));
  return {
    id: arena,
    label: length === 40 ? '20×40 m' : '20×60 m',
    length,
    width: WIDTH,
    markers,
    byId,
  };
}

export const TESTS = PATTERN_SPECS.map(compilePattern);

function marker(id, x, y, kind, side) {
  return { id, x, y, kind, side };
}

function compilePattern(spec) {
  const arena = arenaGeometry(spec.arena);
  const rail = buildRail(arena.length);
  const origin = arena.byId[spec.start.at];
  const state = {
    x: origin.x,
    y: origin.y,
    heading: unit(spec.start.heading[0], spec.start.heading[1]),
    rail,
    arena,
  };

  const movements = spec.movements.map((movement, index) => {
    const number = index + 1;
    const built = runSteps(state, movement);
    return {
      id: `${spec.id}-m${number}`,
      movementNumber: number,
      gait: movement.gait,
      text: movement.text,
      hold: movement.gait === 'halt' ? movement.hold ?? 4 : 0,
      heading: { x: built.entryHeading.x, y: built.entryHeading.y },
      waypoints: built.points.map((point) => ({
        x: round(point.x / WIDTH),
        y: round(1 - point.y / arena.length),
      })),
    };
  });

  return {
    id: spec.id,
    name: spec.name,
    level: spec.level,
    arena: spec.arena,
    arenaLabel: arena.label,
    length: arena.length,
    blurb: spec.blurb,
    movements,
  };
}

function runSteps(state, movement) {
  const entryHeading = { ...state.heading };
  const points = [{ x: state.x, y: state.y }];

  if (movement.gait !== 'halt') {
    for (const step of movement.steps) {
      const piece = applyStep(state, step);
      appendPoints(points, piece.points);
      state.x = piece.x;
      state.y = piece.y;
      state.heading = piece.heading;
    }
  }

  return { points, entryHeading };
}

function applyStep(state, step) {
  const [type] = step;
  if (type === 'line') return lineToLetter(state, step[1]);
  if (type === 'ontoRail') return ontoRail(state, step[1], step[2]);
  if (type === 'rail') return alongRail(state, step[1]);
  if (type === 'circle') return circle(state, step[1], step[2]);
  if (type === 'serpentine') return serpentine(state, step[1], step[2]);
  if (type === 'centerline') return toCenterline(state, step[1]);
  throw new Error(`Unknown step ${type}`);
}

function lineToLetter(state, id) {
  const target = letter(state, id);
  return lineTo(state, target.x, target.y);
}

function lineTo(state, x, y) {
  const dx = x - state.x;
  const dy = y - state.y;
  if (Math.hypot(dx, dy) < 0.02) {
    return { points: [], x, y, heading: state.heading };
  }
  return {
    points: [{ x, y }],
    x,
    y,
    heading: unit(dx, dy),
  };
}

function ontoRail(state, end, rein) {
  const plan = railJoin(state.arena.length, end, rein);
  const points = [];
  appendPoints(points, lineTo(state, plan.lineTo.x, plan.lineTo.y).points);
  appendPoints(points, arcSweep(plan.arc1.cx, plan.arc1.cy, plan.arc1.r, plan.arc1.a0, plan.arc1.sweep));
  appendPoints(points, arcSweep(plan.arc2.cx, plan.arc2.cy, plan.arc2.r, plan.arc2.a0, plan.arc2.sweep));
  const last = points[points.length - 1];
  return { points, x: last.x, y: last.y, heading: plan.heading };
}

function alongRail(state, id) {
  const target = letter(state, id);
  if (target.kind !== 'rail') {
    throw new Error(`${id} is not on the rail`);
  }
  return travelRail(state, target.x, target.y);
}

function circle(state, diameter, rein) {
  const radius = diameter / 2;
  const left = { x: -state.heading.y, y: state.heading.x };
  const right = { x: state.heading.y, y: -state.heading.x };
  const inward = rein === 'left' ? left : right;
  const cx = state.x + inward.x * radius;
  const cy = state.y + inward.y * radius;
  const a0 = Math.atan2(state.y - cy, state.x - cx);
  const sweep = (rein === 'left' ? 1 : -1) * Math.PI * 2;
  const points = arcSweep(cx, cy, radius, a0, sweep);
  const last = points[points.length - 1];
  return {
    points,
    x: last.x,
    y: last.y,
    heading: { ...state.heading },
  };
}

function serpentine(state, endId, loops) {
  const end = letter(state, endId);
  if (endId !== 'A' && endId !== 'C') {
    throw new Error('A serpentine must run from A to C or from C to A');
  }
  const goingUp = end.y > state.y;
  const headingEast = state.heading.x > 0;
  let firstSide;
  if (goingUp) firstSide = headingEast ? 'right' : 'left';
  else firstSide = headingEast ? 'left' : 'right';

  const loopSpan = Math.abs(end.y - state.y) / loops;
  const radius = loopSpan / 2;
  const direction = Math.sign(end.y - state.y) || 1;
  const points = [];
  let heading = state.heading;

  for (let i = 0; i < loops; i += 1) {
    const yStart = state.y + direction * loopSpan * i;
    const yEnd = state.y + direction * loopSpan * (i + 1);
    const cy = (yStart + yEnd) / 2;
    const side = i % 2 === 0 ? firstSide : firstSide === 'left' ? 'right' : 'left';
    const a0 = Math.atan2(yStart - cy, 0);
    const apex = side === 'left' ? Math.PI : 0;
    const sweep = angleBetween(a0 + Math.PI / 2, apex) <= angleBetween(a0 - Math.PI / 2, apex)
      ? Math.PI
      : -Math.PI;
    appendPoints(points, arcSweep(10, cy, radius, a0, sweep));
    const endAngle = a0 + sweep;
    const tx = -Math.sin(endAngle);
    const ty = Math.cos(endAngle);
    heading = sweep > 0 ? { x: tx, y: ty } : { x: -tx, y: -ty };
  }

  const last = points[points.length - 1];
  return { points, x: last.x, y: last.y, heading };
}

function toCenterline(state, id) {
  const target = letter(state, id);
  const turn = nextCenterlineTurn(state);
  const ridden = travelRail(state, turn.x, turn.y);
  const points = ridden.points.slice();
  appendPoints(points, arcSweep(turn.cx, turn.cy, CONNECT_R, turn.a0, turn.sweep));
  const after = points[points.length - 1];
  const finish = lineTo({ ...state, x: after.x, y: after.y, heading: turn.inward }, target.x, target.y);
  appendPoints(points, finish.points);
  return {
    points,
    x: target.x,
    y: target.y,
    heading: finish.heading.x === 0 && finish.heading.y === 0 ? turn.inward : finish.heading,
  };
}

function travelRail(state, x, y) {
  const { rail } = state;
  const start = projectRail(rail, state.x, state.y);
  const end = projectRail(rail, x, y);
  const sign = railSign(rail, start, state.heading);
  let delta = sign > 0 ? end - start : start - end;
  if (delta < 0.05) delta += rail.perimeter;
  const steps = Math.max(2, Math.ceil(delta / 0.4));
  const points = [];
  let last = null;
  for (let i = 1; i <= steps; i += 1) {
    const distance = mod(start + sign * delta * (i / steps), rail.perimeter);
    last = pointOnRail(rail, distance);
    points.push(last.point);
  }
  return {
    points,
    x: last.point.x,
    y: last.point.y,
    heading: scale(last.tangent, sign),
  };
}

function nextCenterlineTurn(state) {
  const { rail, arena } = state;
  const turns = centerlineTurns(arena.length);
  const here = projectRail(rail, state.x, state.y);
  const sign = railSign(rail, here, state.heading);
  let best = null;

  for (const turn of turns) {
    const at = projectRail(rail, turn.x, turn.y);
    const tangent = pointOnRail(rail, at).tangent;
    const travel = scale(tangent, sign);
    if (dot(travel, turn.approach) < 0.7) continue;
    let delta = sign > 0 ? at - here : here - at;
    if (delta < 0.4) delta += rail.perimeter;
    if (!best || delta < best.delta) best = { turn, delta };
  }

  if (!best) throw new Error('No center-line turn ahead of the horse');
  return best.turn;
}

function centerlineTurns(length) {
  const r = CONNECT_R;
  return [
    {
      x: 14, y: 0, approach: { x: -1, y: 0 },
      cx: 14, cy: r, a0: -Math.PI / 2, sweep: -Math.PI / 2,
      inward: { x: 0, y: 1 },
    },
    {
      x: 6, y: 0, approach: { x: 1, y: 0 },
      cx: 6, cy: r, a0: -Math.PI / 2, sweep: Math.PI / 2,
      inward: { x: 0, y: 1 },
    },
    {
      x: 6, y: length, approach: { x: 1, y: 0 },
      cx: 6, cy: length - r, a0: Math.PI / 2, sweep: -Math.PI / 2,
      inward: { x: 0, y: -1 },
    },
    {
      x: 14, y: length, approach: { x: -1, y: 0 },
      cx: 14, cy: length - r, a0: Math.PI / 2, sweep: Math.PI / 2,
      inward: { x: 0, y: -1 },
    },
  ];
}

function railJoin(length, end, rein) {
  const r = CONNECT_R;
  const R = CORNER_R;
  if (end === 'C' && rein === 'left') {
    return {
      lineTo: { x: 10, y: length - r },
      arc1: { cx: R, cy: length - r, r, a0: 0, sweep: Math.PI / 2 },
      arc2: { cx: R, cy: length - R, r: R, a0: Math.PI / 2, sweep: Math.PI / 2 },
      heading: { x: 0, y: -1 },
    };
  }
  if (end === 'C' && rein === 'right') {
    return {
      lineTo: { x: 10, y: length - r },
      arc1: { cx: WIDTH - R, cy: length - r, r, a0: Math.PI, sweep: -Math.PI / 2 },
      arc2: { cx: WIDTH - R, cy: length - R, r: R, a0: Math.PI / 2, sweep: -Math.PI / 2 },
      heading: { x: 0, y: -1 },
    };
  }
  if (end === 'A' && rein === 'left') {
    return {
      lineTo: { x: 10, y: r },
      arc1: { cx: WIDTH - R, cy: r, r, a0: Math.PI, sweep: Math.PI / 2 },
      arc2: { cx: WIDTH - R, cy: R, r: R, a0: -Math.PI / 2, sweep: Math.PI / 2 },
      heading: { x: 0, y: 1 },
    };
  }
  if (end === 'A' && rein === 'right') {
    return {
      lineTo: { x: 10, y: r },
      arc1: { cx: R, cy: r, r, a0: 0, sweep: -Math.PI / 2 },
      arc2: { cx: R, cy: R, r: R, a0: -Math.PI / 2, sweep: -Math.PI / 2 },
      heading: { x: 0, y: 1 },
    };
  }
  throw new Error(`Cannot join the rail at ${end} on the ${rein} rein`);
}

function buildRail(length) {
  const R = CORNER_R;
  const segs = [
    lineSeg(10, 0, WIDTH - R, 0),
    arcSeg(WIDTH - R, R, R, -Math.PI / 2, Math.PI / 2),
    lineSeg(WIDTH, R, WIDTH, length - R),
    arcSeg(WIDTH - R, length - R, R, 0, Math.PI / 2),
    lineSeg(WIDTH - R, length, R, length),
    arcSeg(R, length - R, R, Math.PI / 2, Math.PI / 2),
    lineSeg(0, length - R, 0, R),
    arcSeg(R, R, R, Math.PI, Math.PI / 2),
    lineSeg(R, 0, 10, 0),
  ];
  let distance = 0;
  for (const seg of segs) {
    seg.d0 = distance;
    distance += seg.len;
  }
  return { segs, perimeter: distance };
}

function lineSeg(x1, y1, x2, y2) {
  return {
    kind: 'line',
    x1, y1, x2, y2,
    len: Math.hypot(x2 - x1, y2 - y1),
  };
}

function arcSeg(cx, cy, r, a0, sweep) {
  return { kind: 'arc', cx, cy, r, a0, sweep, len: Math.abs(sweep) * r };
}

function pointOnRail(rail, distance) {
  const d = mod(distance, rail.perimeter);
  const seg = rail.segs.find((item, index) => {
    const end = item.d0 + item.len;
    return d >= item.d0 - 1e-6 && (d < end || index === rail.segs.length - 1);
  });
  const t = seg.len === 0 ? 0 : Math.min(1, (d - seg.d0) / seg.len);
  if (seg.kind === 'line') {
    return {
      point: {
        x: seg.x1 + (seg.x2 - seg.x1) * t,
        y: seg.y1 + (seg.y2 - seg.y1) * t,
      },
      tangent: unit(seg.x2 - seg.x1, seg.y2 - seg.y1),
    };
  }
  const angle = seg.a0 + seg.sweep * t;
  const tangent = { x: -Math.sin(angle), y: Math.cos(angle) };
  return {
    point: {
      x: seg.cx + seg.r * Math.cos(angle),
      y: seg.cy + seg.r * Math.sin(angle),
    },
    tangent: seg.sweep >= 0 ? tangent : scale(tangent, -1),
  };
}

function projectRail(rail, x, y) {
  let bestD = 0;
  let best = Infinity;
  for (const seg of rail.segs) {
    const hit = projectSeg(seg, x, y);
    if (hit.dist < best) {
      best = hit.dist;
      bestD = seg.d0 + hit.t * seg.len;
    }
  }
  return mod(bestD, rail.perimeter);
}

function projectSeg(seg, x, y) {
  if (seg.kind === 'line') {
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((x - seg.x1) * dx + (y - seg.y1) * dy) / len2;
    t = Math.min(1, Math.max(0, t));
    const px = seg.x1 + dx * t;
    const py = seg.y1 + dy * t;
    return { t, dist: Math.hypot(x - px, y - py) };
  }
  let angle = Math.atan2(y - seg.cy, x - seg.cx);
  const turns = unwrap(seg.a0, angle);
  const end = seg.a0 + seg.sweep;
  const clamped = seg.sweep >= 0
    ? Math.min(end, Math.max(seg.a0, turns))
    : Math.max(end, Math.min(seg.a0, turns));
  const t = seg.sweep === 0 ? 0 : (clamped - seg.a0) / seg.sweep;
  const px = seg.cx + seg.r * Math.cos(clamped);
  const py = seg.cy + seg.r * Math.sin(clamped);
  return { t, dist: Math.hypot(x - px, y - py) };
}

function railSign(rail, distance, heading) {
  const tangent = pointOnRail(rail, distance).tangent;
  return dot(tangent, heading) >= 0 ? 1 : -1;
}

function arcSweep(cx, cy, r, a0, sweep) {
  const length = Math.abs(sweep) * r;
  const count = Math.max(2, Math.ceil(length / 0.4));
  const points = [];
  for (let i = 0; i <= count; i += 1) {
    const angle = a0 + sweep * (i / count);
    points.push({
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    });
  }
  return points;
}

function appendPoints(target, extra) {
  for (const point of extra) {
    const last = target[target.length - 1];
    if (!last || Math.hypot(last.x - point.x, last.y - point.y) > 0.004) {
      target.push(point);
    }
  }
}

function letter(state, id) {
  const found = state.arena.byId[id];
  if (!found) throw new Error(`Unknown letter ${id}`);
  return found;
}

function unit(x, y) {
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

function scale(vector, scalar) {
  return { x: vector.x * scalar, y: vector.y * scalar };
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

function mod(value, span) {
  const next = value % span;
  return next < 0 ? next + span : next;
}

function unwrap(reference, angle) {
  let next = angle;
  while (next < reference - Math.PI) next += Math.PI * 2;
  while (next > reference + Math.PI) next -= Math.PI * 2;
  return next;
}

function angleBetween(a, b) {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

function round(value) {
  return Math.round(value * 10000) / 10000;
}
