/**
 * One typed config for the brain navigation of every page. Coordinates are in a 320 x 240 box.
 * Fixed pages (landing, /me, /cv) have named spots; /blog and a post page fill numbered slots with
 * whatever the collection or the post headings provide.
 */
export type NodeKind = 'home' | 'page' | 'section' | 'post';

export interface Spot {
  x: number;
  y: number;
  /** Which side of the node the label sits on. */
  side: 'left' | 'right';
}

export interface BrainNode extends Spot {
  id: string;
  label: string;
  /** "#id" for a section of the current page, a path for another page. */
  href: string;
  kind: NodeKind;
}

export type PageKey = 'landing' | 'me' | 'cv' | 'blog' | 'post';

/** What a page hands over: the nodes without positions. Positions come from this file. */
export interface NavItem {
  id: string;
  label: string;
  href: string;
  kind: NodeKind;
}

export interface Brain {
  nodes: BrainNode[];
  /** Pairs of node indices. */
  edges: [number, number][];
}

/** The home neuron: top of the brain, on every page. */
export const HOME: NavItem = {
  id: 'home',
  label: 'Home',
  href: '/',
  kind: 'home',
};

const HOME_SPOT: Spot = { x: 112, y: 40, side: 'left' };

interface FixedLayout {
  spots: Record<string, Spot>;
  edges: [string, string][];
}

const FIXED: Record<'landing' | 'me' | 'cv', FixedLayout> = {
  landing: {
    spots: {
      home: { x: 160, y: 40, side: 'right' },
      me: { x: 84, y: 112, side: 'right' },
      cv: { x: 236, y: 112, side: 'left' },
      blog: { x: 160, y: 186, side: 'right' },
    },
    edges: [
      ['home', 'me'],
      ['home', 'cv'],
      ['me', 'blog'],
      ['cv', 'blog'],
      ['me', 'cv'],
    ],
  },
  me: {
    spots: {
      home: HOME_SPOT,
      human: { x: 256, y: 104, side: 'left' },
      code: { x: 160, y: 66, side: 'right' },
      proud: { x: 112, y: 152, side: 'right' },
      focus: { x: 204, y: 156, side: 'right' },
      consulting: { x: 238, y: 124, side: 'left' },
      blog: { x: 66, y: 104, side: 'right' },
      contact: { x: 164, y: 216, side: 'right' },
    },
    edges: [
      ['home', 'code'],
      ['home', 'blog'],
      ['human', 'code'],
      ['code', 'proud'],
      ['code', 'focus'],
      ['human', 'focus'],
      ['code', 'blog'],
      ['blog', 'proud'],
      ['proud', 'contact'],
      ['focus', 'contact'],
      ['human', 'consulting'],
      ['consulting', 'focus'],
    ],
  },
  cv: {
    spots: {
      home: HOME_SPOT,
      experience: { x: 224, y: 92, side: 'left' },
      certs: { x: 92, y: 118, side: 'right' },
      skills: { x: 196, y: 164, side: 'right' },
      education: { x: 142, y: 214, side: 'right' },
    },
    edges: [
      ['home', 'experience'],
      ['home', 'certs'],
      ['experience', 'certs'],
      ['experience', 'skills'],
      ['certs', 'skills'],
      ['skills', 'education'],
    ],
  },
};

/** Slots for pages whose nodes are not known in advance (blog posts, post headings), filled in order. */
const SLOTS: Spot[] = [
  { x: 236, y: 72, side: 'left' },
  { x: 84, y: 96, side: 'right' },
  { x: 238, y: 120, side: 'left' },
  { x: 90, y: 144, side: 'right' },
  { x: 230, y: 168, side: 'left' },
  { x: 112, y: 192, side: 'right' },
  { x: 176, y: 216, side: 'right' },
];

/** The most nodes a dynamic page can draw; the rest stay in the plain list only. */
export const MAX_DYNAMIC_NODES = SLOTS.length;

/** Edges of a dynamic page, as node indices (0 is the home neuron, slot i is node i + 1). */
const SLOT_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [4, 6],
  [5, 6],
  [6, 7],
];

/** Positions for a fixed page. A missing spot is a mistake in this file, so it throws at build time. */
function fixedBrain(page: 'landing' | 'me' | 'cv', items: NavItem[]): Brain {
  const { spots, edges } = FIXED[page];
  const nodes = items.map((item): BrainNode => {
    const spot = spots[item.id];
    if (!spot) throw new Error(`No brain spot for "${item.id}" on "${page}"`);
    return { ...item, ...spot };
  });
  const index = new Map(nodes.map((node, i) => [node.id, i]));
  return {
    nodes,
    edges: edges.flatMap(([a, b]) => {
      const from = index.get(a);
      const to = index.get(b);
      return from === undefined || to === undefined ? [] : [[from, to]];
    }),
  };
}

function dynamicBrain(items: NavItem[]): Brain {
  const [home, ...rest] = items;
  const nodes: BrainNode[] = [
    { ...home, ...HOME_SPOT },
    ...rest
      .slice(0, SLOTS.length)
      .map((item, i): BrainNode => ({ ...item, ...SLOTS[i] })),
  ];
  return {
    nodes,
    edges: SLOT_EDGES.filter(([a, b]) => a < nodes.length && b < nodes.length),
  };
}

/**
 * Positions for a page. `items` starts with the home neuron. Throws when a fixed page lists a node
 * that has no spot. Dynamic pages (blog, post) draw as many items as there are slots.
 */
export function layoutBrain(page: PageKey, items: NavItem[]): Brain {
  return page === 'blog' || page === 'post'
    ? dynamicBrain(items)
    : fixedBrain(page, items);
}

/**
 * Hover and focus highlight for one page: the node, its neighbours and the edges between them. Plain CSS
 * (`:has`), generated from the edges of this page so that no script and no per-index rules are kept by hand.
 * Applies on wide screens only, where the brain is drawn.
 */
export function brainHoverCss(brain: Brain): string {
  const rules = brain.nodes.map((_, i) => {
    const on = `.spy--brain:has(a[data-i='${i}']:is(:hover,:focus-visible))`;
    return [
      `${on} li[data-n~='${i}'] .dot::before{--node:var(--color-accent)}`,
      `${on} a[data-i='${i}'] .dot::before{--node:var(--color-accent);--node-fill:var(--color-accent);--node-mark:var(--color-background);transform:scale(1.35)}`,
      `${on} :is(path[data-from='${i}'],path[data-to='${i}']){stroke:var(--color-accent);opacity:1}`,
    ].join('\n');
  });
  return `@media (min-width:76rem){\n${rules.join('\n')}\n}`;
}

/** Look of the brain drawing (BRAIN_STYLE in site.config.mjs). Geometry of the edges depends on it; colours and shapes are CSS tokens. */
export type BrainStyle = 'strata' | 'registry' | 'rings' | 'ledger';

export const BRAIN_STYLES: readonly BrainStyle[] = [
  'strata',
  'registry',
  'rings',
  'ledger',
];

/** Checks a style name (the config value). */
export function parseBrainStyle(value: string): BrainStyle {
  const style = BRAIN_STYLES.find((candidate) => candidate === value);
  if (!style)
    throw new Error(
      `BRAIN_STYLE must be one of ${BRAIN_STYLES.join(', ')}, got "${value}"`,
    );
  return style;
}

interface Point {
  x: number;
  y: number;
}

const GRID = 8;

/** Corner treatment of a route: sharp, cut at 45 degrees, or rounded. */
type Corner = 'sharp' | 'chamfer' | 'round';

/** Points of a horizontal-vertical-horizontal route (vertical-horizontal-vertical when the edge is taller than wide). */
function elbowPoints(from: Point, to: Point, snap: boolean): Point[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 || dy === 0) return [from, to];
  const half = (a: number, d: number): number => {
    const mid = a + d / 2;
    if (!snap) return mid;
    const snapped = Math.round(mid / GRID) * GRID;
    return Math.min(Math.max(snapped, Math.min(a, a + d)), Math.max(a, a + d));
  };
  if (Math.abs(dx) >= Math.abs(dy)) {
    const x = half(from.x, dx);
    return [from, { x, y: from.y }, { x, y: to.y }, to];
  }
  const y = half(from.y, dy);
  return [from, { x: from.x, y }, { x: to.x, y }, to];
}

/** Path data through the points, with the inner corners treated as asked (`size` is the cut or radius, in box units). */
function through(points: Point[], corner: Corner, size: number): string {
  const move = (pt: Point): string => `${pt.x} ${pt.y}`;
  if (corner === 'sharp' || points.length < 3)
    return points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${move(pt)}`).join('');
  let d = `M${move(points[0])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [prev, at, next] = [points[i - 1], points[i], points[i + 1]];
    const before = Math.min(size, Math.hypot(at.x - prev.x, at.y - prev.y) / 2);
    const after = Math.min(size, Math.hypot(next.x - at.x, next.y - at.y) / 2);
    const enter = {
      x: at.x - Math.sign(at.x - prev.x) * before,
      y: at.y - Math.sign(at.y - prev.y) * before,
    };
    const leave = {
      x: at.x + Math.sign(next.x - at.x) * after,
      y: at.y + Math.sign(next.y - at.y) * after,
    };
    d += `L${move(enter)}`;
    d += corner === 'round' ? `Q${move(at)} ${move(leave)}` : `L${move(leave)}`;
  }
  return `${d}L${move(points[points.length - 1])}`;
}

/**
 * The path of one edge, as SVG path data.
 * ledger: horizontal and vertical runs with sharp 90 degree elbows.
 * registry: the same on an 8 unit grid, corners cut at 45 degrees.
 * rings: the same with rounded corners.
 * strata: one vertical drop and one horizontal run; `flip` chooses which comes first.
 */
export function edgePath(
  style: BrainStyle,
  from: Point,
  to: Point,
  flip = false,
): string {
  if (style === 'strata') {
    const corner = flip ? { x: to.x, y: from.y } : { x: from.x, y: to.y };
    const aligned = from.x === to.x || from.y === to.y;
    return through(aligned ? [from, to] : [from, corner, to], 'sharp', 0);
  }
  const points = elbowPoints(from, to, style === 'registry');
  if (style === 'registry') return through(points, 'chamfer', 4);
  if (style === 'rings') return through(points, 'round', 6);
  return through(points, 'sharp', 0);
}

/** The middle of an edge, where the rings preset puts its waypoint. */
export function edgeMid(from: Point, to: Point): Point {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}

/** Indices of the nodes joined to node `i` by an edge. */
export function neighbours(brain: Brain, i: number): number[] {
  return brain.edges.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));
}

/** Brain effects: `off` draws nothing extra, `glow` adds halos, `full` adds firing neurons too. */
export type BrainFx = 'off' | 'glow' | 'full';

const BRAIN_FX_VALUES: readonly BrainFx[] = ['off', 'glow', 'full'];

/** Checks the value of `BRAIN_FX` in site.config.mjs (plain JavaScript, so nothing else checks it). */
export function parseBrainFx(value: string): BrainFx {
  const fx = BRAIN_FX_VALUES.find((candidate) => candidate === value);
  if (!fx)
    throw new Error(`BRAIN_FX must be off, glow or full, got "${value}"`);
  return fx;
}

/**
 * One firing: a short pulse travels along `edge` from node `from` to node `to`, then `to` lights up briefly.
 * Firings are spread over two lanes. A lane shows one firing per `slot` seconds and cycles through its edges,
 * so at most two firings overlap and a node flashes at most twice per second (WCAG 2.3.1 allows three).
 */
export interface Firing {
  edge: number;
  from: number;
  to: number;
  lane: number;
  /** Seconds before the first run, so the page is calm at the start. */
  delay: number;
}

export interface Lane {
  /** Seconds between two firings of this lane. */
  slot: number;
  /** Seconds of one full cycle (slot times the number of firings in the lane). */
  cycle: number;
}

export interface FiringPlan {
  lanes: Lane[];
  firings: Firing[];
}

/** Seconds between firings per lane: inside the 4 to 9 s the owner asked for, and not multiples of each other. */
const LANE_SLOTS = [4.5, 7];
const MAX_EDGES_PER_LANE = 4;
/** Travel of the pulse and the glow of the node it reaches, in seconds. */
export const PULSE_TRAVEL = 0.9;
export const FLASH_DURATION = 0.8;

/** Which edges fire and when. Deterministic from the edges, so the build is reproducible. */
export function planFiring(brain: Brain): FiringPlan {
  const perLane = LANE_SLOTS.map((): number[] => []);
  brain.edges.forEach((_, edge) => {
    const lane = perLane[edge % perLane.length];
    if (lane.length < MAX_EDGES_PER_LANE) lane.push(edge);
  });
  const lanes: Lane[] = [];
  const firings: Firing[] = [];
  perLane.forEach((edges, lane) => {
    if (edges.length === 0) return;
    const slot = LANE_SLOTS[lane];
    lanes[lane] = { slot, cycle: slot * edges.length };
    edges.forEach((edge, k) => {
      const [a, b] = brain.edges[edge];
      // Every second firing runs the other way, so the light does not always end on the same side.
      const reverse = (k + lane) % 2 === 1;
      firings.push({
        edge,
        from: reverse ? b : a,
        to: reverse ? a : b,
        lane,
        delay: 2 + lane * 1.5 + k * slot,
      });
    });
  });
  return { lanes, firings };
}

const pct = (seconds: number, cycle: number): string =>
  ((seconds / cycle) * 100).toFixed(3);

/** Keyframes for the pulse and the node flash of every lane in use. Percentages depend on the lane cycle. */
export function brainFxCss(plan: FiringPlan): string {
  const parts = plan.lanes.flatMap((lane, i) => {
    const travel = pct(PULSE_TRAVEL, lane.cycle);
    const end = pct(PULSE_TRAVEL + FLASH_DURATION, lane.cycle);
    const peak = pct(PULSE_TRAVEL + 0.15, lane.cycle);
    return [
      `@keyframes brain-pulse-${i}{0%{stroke-dashoffset:12;opacity:0}4%{opacity:1}${travel}%{stroke-dashoffset:-100;opacity:1}${pct(PULSE_TRAVEL + 0.05, lane.cycle)}%,100%{stroke-dashoffset:-100;opacity:0}}`,
      `@keyframes brain-flash-${i}{0%,${pct(PULSE_TRAVEL - 0.1, lane.cycle)}%{opacity:0}${peak}%{opacity:1}${end}%,100%{opacity:0}}`,
      `.spy--brain[data-fx='full'] .pulse[data-lane='${i}']{animation:brain-pulse-${i} ${lane.cycle}s linear var(--delay) infinite}`,
      `.spy--brain[data-fx='full'] .flash[data-lane='${i}']{animation:brain-flash-${i} ${lane.cycle}s ease-out var(--delay) infinite}`,
    ];
  });
  return parts.length === 0
    ? ''
    : `@media (min-width:76rem) and (prefers-reduced-motion:no-preference){\n${parts.join('\n')}\n}`;
}
