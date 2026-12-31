/** Layout of the brain-shaped section navigation. Coordinates are in a 320 x 240 box. */
export interface BrainNode {
  x: number;
  y: number;
  /** Which side of the node the label sits on. */
  side: 'left' | 'right';
}

export const BRAIN_NODES: Record<string, BrainNode> = {
  human: { x: 256, y: 104, side: 'left' },
  code: { x: 160, y: 58, side: 'right' },
  work: { x: 196, y: 148, side: 'right' },
  consulting: { x: 238, y: 124, side: 'left' },
  blog: { x: 66, y: 100, side: 'right' },
  contact: { x: 164, y: 216, side: 'right' },
};

export const BRAIN_EDGES: [string, string][] = [
  ['human', 'code'],
  ['code', 'work'],
  ['human', 'work'],
  ['code', 'blog'],
  ['blog', 'work'],
  ['work', 'contact'],
  ['human', 'consulting'],
  ['consulting', 'work'],
];

/** True when every section has a place in the diagram. */
export function canDrawBrain(ids: string[]): boolean {
  return ids.every((id) => id in BRAIN_NODES);
}
