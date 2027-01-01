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

export type PageKey = 'blog' | 'post';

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

/** Pages with a map (src/lib/site-map.ts): the large hub on Home, a compact map with sections on /me and /cv. */
export type MapPageKey = 'home' | 'me' | 'cv';

/** The four page nodes sit at the corners of the compact map and keep their place on every page that has sections. */
const PAGE_SPOTS: Record<string, Spot> = {
  'page-home': { x: 44, y: 40, side: 'right' },
  'page-me': { x: 276, y: 40, side: 'left' },
  'page-cv': { x: 276, y: 214, side: 'left' },
  'page-blog': { x: 44, y: 214, side: 'right' },
};

/** The hub on Home: the same four pages, large and in the middle of the brain, all linked to each other. */
const HUB: FixedLayout = {
  spots: {
    'page-home': { x: 160, y: 40, side: 'right' },
    'page-me': { x: 84, y: 112, side: 'left' },
    'page-cv': { x: 236, y: 112, side: 'right' },
    'page-blog': { x: 160, y: 186, side: 'right' },
  },
  edges: [
    ['page-home', 'page-me'],
    ['page-home', 'page-cv'],
    ['page-me', 'page-blog'],
    ['page-cv', 'page-blog'],
    ['page-me', 'page-cv'],
  ],
};

/** Sections of a page: spots inside the brain and the edges between them. The first section is tethered to the page node. */
const SECTION_LAYOUT: Record<'me' | 'cv', FixedLayout> = {
  me: {
    spots: {
      human: { x: 256, y: 104, side: 'left' },
      code: { x: 160, y: 66, side: 'right' },
      proud: { x: 112, y: 152, side: 'right' },
      focus: { x: 204, y: 156, side: 'right' },
      consulting: { x: 238, y: 124, side: 'left' },
      blog: { x: 66, y: 104, side: 'right' },
      contact: { x: 120, y: 190, side: 'right' },
    },
    edges: [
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
      experience: { x: 224, y: 92, side: 'left' },
      certs: { x: 92, y: 118, side: 'right' },
      skills: { x: 196, y: 164, side: 'right' },
      education: { x: 132, y: 190, side: 'right' },
    },
    edges: [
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

function connect(
  nodes: BrainNode[],
  edges: [string, string][],
): [number, number][] {
  const index = new Map(nodes.map((node, i) => [node.id, i]));
  return edges.flatMap(([a, b]) => {
    const from = index.get(a);
    const to = index.get(b);
    return from === undefined || to === undefined ? [] : [[from, to]];
  });
}

function spotFor(spots: Record<string, Spot>, id: string, page: string): Spot {
  const spot = spots[id];
  if (!spot) throw new Error(`No brain spot for "${id}" on "${page}"`);
  return spot;
}

/**
 * Positions for the map of Home, /me or /cv. `items` are the four page nodes first, then the sections of the page
 * (`buildSiteMap`). A node without a spot, or a page without a map, throws at build time.
 * On /me and /cv the current page node is tethered to the first section, so the sections read as its expansion.
 */
export function layoutMap(page: string, items: NavItem[]): Brain {
  if (page !== 'home' && page !== 'me' && page !== 'cv')
    throw new Error(`No brain map for "${page}"`);
  const sections = page === 'home' ? undefined : SECTION_LAYOUT[page];
  const spots =
    page === 'home' ? HUB.spots : { ...PAGE_SPOTS, ...sections?.spots };
  const nodes = items.map((item): BrainNode => ({
    ...item,
    ...spotFor(spots, item.id, page),
  }));
  const edges = connect(
    nodes,
    page === 'home' ? HUB.edges : (sections?.edges ?? []),
  );
  if (page !== 'home') {
    const from = nodes.findIndex((node) => node.id === `page-${page}`);
    const to = nodes.findIndex((node) => node.kind === 'section');
    if (from !== -1 && to !== -1) edges.push([from, to]);
  }
  return { nodes, edges };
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
 * Positions for the side brain of /blog and a post page. `items` starts with the home neuron; as many items as
 * there are slots are drawn.
 */
export function layoutBrain(_page: 'blog' | 'post', items: NavItem[]): Brain {
  return dynamicBrain(items);
}

/** Where generated CSS applies: the root class of the brain and the smallest viewport width (`null`: every width). */
export interface ScopeOptions {
  scope?: string;
  minWidth?: string | null;
}

/**
 * Hover and focus highlight for one page: the node, its neighbours and the edges between them. Plain CSS
 * (`:has`), generated from the edges of this page so that no script and no per-index rules are kept by hand.
 * Applies on wide screens only, where the brain is drawn.
 */
export function brainHoverCss(
  brain: Brain,
  { scope = '.spy--brain', minWidth = '76rem' }: ScopeOptions = {},
): string {
  const rules = brain.nodes.map((_, i) => {
    const on = `${scope}:has(a[data-i='${i}']:is(:hover,:focus-visible))`;
    return [
      `${on} li[data-n~='${i}'] .dot::before{--node:var(--color-accent)}`,
      `${on} a[data-i='${i}'] .dot::before{--node:var(--color-accent);--node-fill:var(--color-accent);--node-mark:var(--color-background);transform:scale(1.35)}`,
      `${on} :is(path[data-from='${i}'],path[data-to='${i}']){stroke:var(--color-accent);opacity:1}`,
    ].join('\n');
  });
  const body = rules.join('\n');
  return minWidth ? `@media (min-width:${minWidth}){\n${body}\n}` : body;
}

interface Point {
  x: number;
  y: number;
}

/**
 * The path of one edge, as SVG path data: one vertical drop and one horizontal run, like a step between two layers.
 * `flip` chooses which comes first. A reversed pulse passes the opposite `flip` and so stays on its edge.
 */
export function edgePath(from: Point, to: Point, flip = false): string {
  const corner = flip ? { x: to.x, y: from.y } : { x: from.x, y: to.y };
  const aligned = from.x === to.x || from.y === to.y;
  const points = aligned ? [from, to] : [from, corner, to];
  return points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x} ${pt.y}`)
    .join('');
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
export function brainFxCss(
  plan: FiringPlan,
  { scope = '.spy--brain', minWidth = '76rem' }: ScopeOptions = {},
): string {
  const parts = plan.lanes.flatMap((lane, i) => {
    const travel = pct(PULSE_TRAVEL, lane.cycle);
    const end = pct(PULSE_TRAVEL + FLASH_DURATION, lane.cycle);
    const peak = pct(PULSE_TRAVEL + 0.15, lane.cycle);
    return [
      `@keyframes brain-pulse-${i}{0%{stroke-dashoffset:12;opacity:0}4%{opacity:1}${travel}%{stroke-dashoffset:-100;opacity:1}${pct(PULSE_TRAVEL + 0.05, lane.cycle)}%,100%{stroke-dashoffset:-100;opacity:0}}`,
      `@keyframes brain-flash-${i}{0%,${pct(PULSE_TRAVEL - 0.1, lane.cycle)}%{opacity:0}${peak}%{opacity:1}${end}%,100%{opacity:0}}`,
      `${scope}[data-fx='full'] .pulse[data-lane='${i}']{animation:brain-pulse-${i} ${lane.cycle}s linear var(--delay) infinite}`,
      `${scope}[data-fx='full'] .flash[data-lane='${i}']{animation:brain-flash-${i} ${lane.cycle}s ease-out var(--delay) infinite}`,
    ];
  });
  return parts.length === 0
    ? ''
    : `@media ${minWidth ? `(min-width:${minWidth}) and ` : ''}(prefers-reduced-motion:no-preference){\n${parts.join('\n')}\n}`;
}
