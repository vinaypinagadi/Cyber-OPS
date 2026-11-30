export type NodeKind =
  | 'user'
  | 'laptop'
  | 'server'
  | 'firewall'
  | 'router'
  | 'switch'
  | 'database'
  | 'siem'
  | 'attacker'
  | 'cloud'
  | 'access-point';

export type NodeTone = 'beige' | 'green' | 'pink' | 'blue' | 'threat' | 'teal';

export interface Point2D {
  x: number;
  y: number;
}

export const STAGE_WIDTH = 800;
export const STAGE_HEIGHT = 460;

export const ISO_BOX_RX = 44;
export const ISO_BOX_RY = 22;
export const ISO_BOX_HEIGHT = 24;
export const ISO_TOP_OFFSET_Y = -12;

export const DEFAULT_TONE_BY_KIND: Record<NodeKind, NodeTone> = {
  user: 'beige',
  laptop: 'beige',
  server: 'green',
  cloud: 'green',
  database: 'pink',
  router: 'blue',
  switch: 'blue',
  'access-point': 'blue',
  attacker: 'threat',
  firewall: 'teal',
  siem: 'teal',
};

export const TONE_VARS: Record<
  NodeTone,
  {
    top: string;
    left: string;
    right: string;
    stroke: string;
    text: string;
    pillBg: string;
    pillText: string;
  }
> = {
  beige: {
    top: 'var(--iso-beige-top)',
    left: 'var(--iso-beige-left)',
    right: 'var(--iso-beige-right)',
    stroke: 'var(--iso-beige-stroke)',
    text: 'var(--iso-beige-text)',
    pillBg: 'var(--iso-beige-top)',
    pillText: 'var(--iso-beige-text)',
  },
  green: {
    top: 'var(--iso-green-top)',
    left: 'var(--iso-green-left)',
    right: 'var(--iso-green-right)',
    stroke: 'var(--iso-green-stroke)',
    text: 'var(--iso-green-text)',
    pillBg: 'var(--iso-green-top)',
    pillText: 'var(--iso-green-text)',
  },
  pink: {
    top: 'var(--iso-pink-top)',
    left: 'var(--iso-pink-left)',
    right: 'var(--iso-pink-right)',
    stroke: 'var(--iso-pink-stroke)',
    text: 'var(--iso-pink-text)',
    pillBg: 'var(--iso-pink-top)',
    pillText: 'var(--iso-pink-text)',
  },
  blue: {
    top: 'var(--iso-blue-top)',
    left: 'var(--iso-blue-left)',
    right: 'var(--iso-blue-right)',
    stroke: 'var(--iso-blue-stroke)',
    text: 'var(--iso-blue-text)',
    pillBg: 'var(--iso-blue-top)',
    pillText: 'var(--iso-blue-text)',
  },
  threat: {
    top: 'var(--iso-threat-top)',
    left: 'var(--iso-threat-left)',
    right: 'var(--iso-threat-right)',
    stroke: 'var(--iso-threat-stroke)',
    text: 'var(--iso-threat-text)',
    pillBg: 'var(--iso-threat-top)',
    pillText: 'var(--iso-threat-text)',
  },
  teal: {
    top: 'var(--iso-teal-top)',
    left: 'var(--iso-teal-left)',
    right: 'var(--iso-teal-right)',
    stroke: 'var(--iso-teal-stroke)',
    text: 'var(--iso-teal-text)',
    pillBg: 'var(--iso-teal-top)',
    pillText: 'var(--iso-teal-text)',
  },
};

export function getIsoBoxPolygons(
  x: number,
  y: number,
  rx = ISO_BOX_RX,
  ry = ISO_BOX_RY,
  height = ISO_BOX_HEIGHT,
) {
  const cy = y + ISO_TOP_OFFSET_Y;

  const top: Point2D = { x, y: cy - ry };
  const right: Point2D = { x: x + rx, y: cy };
  const front: Point2D = { x, y: cy + ry };
  const left: Point2D = { x: x - rx, y: cy };

  const leftBottom: Point2D = { x: left.x, y: left.y + height };
  const frontBottom: Point2D = { x: front.x, y: front.y + height };
  const rightBottom: Point2D = { x: right.x, y: right.y + height };

  const toPoints = (pts: Point2D[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

  return {
    topCenter: { x, y: cy },
    anchorCenter: { x, y: cy + height * 0.45 },
    bottomCenter: { x, y: frontBottom.y },
    topFace: toPoints([top, right, front, left]),
    leftFace: toPoints([left, front, frontBottom, leftBottom]),
    rightFace: toPoints([front, right, rightBottom, frontBottom]),
    shadowDiamond: toPoints([
      { x, y: cy - ry + height + 8 },
      { x: x + rx + 4, y: cy + height + 8 },
      { x, y: cy + ry + height + 10 },
      { x: x - rx - 4, y: cy + height + 8 },
    ]),
    highlightRing: toPoints([
      { x, y: cy - ry - 6 },
      { x: x + rx + 8, y: cy },
      { x, y: cy + ry + height + 6 },
      { x: x - rx - 8, y: cy },
    ]),
  };
}

/**
 * Computes a point along a polyline given normalized progress in [0, 1].
 * Distance-weighted so packets move at uniform visual speed across multi-hop paths.
 */
export function interpolatePolyline(points: Point2D[], progress: number): Point2D {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(1, progress));
  const segLengths: number[] = [];
  let total = 0;

  for (let i = 0; i < points.length - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    total += len;
  }

  if (total === 0) return points[0];

  const targetDist = clamped * total;
  let traversed = 0;

  for (let i = 0; i < segLengths.length; i += 1) {
    const segLen = segLengths[i];
    if (traversed + segLen >= targetDist || i === segLengths.length - 1) {
      const localT = segLen === 0 ? 0 : (targetDist - traversed) / segLen;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    traversed += segLen;
  }

  return points[points.length - 1];
}
