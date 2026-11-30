import { getIsoBoxPolygons, type Point2D } from '@/components/isometric/geometry';
import type {
  StageCodeCallout,
  StageEdge,
  StageNode,
  StagePacketFlow,
} from '@/components/isometric/IsometricStage';
import type { NodeVisualState } from '@/components/isometric/IsoBox';
import {
  resolveLocalizedText,
  type LanguageCode,
  type LogEntry,
  type Metric,
  type Scene,
  type TimelineAction,
  type ViewFilter,
} from '@/lib/schema/lesson';

export type PlayerViewMode = 'attacker' | 'defender';

export interface EvaluatedSceneState {
  metrics: Metric[];
  nodes: StageNode[];
  edges: StageEdge[];
  flows: StagePacketFlow[];
  codeCards: StageCodeCallout[];
  logs: LogEntry[];
  narrationText: string;
  timelineDurationSec: number;
}

function matchesView(view: ViewFilter | undefined, mode: PlayerViewMode): boolean {
  if (!view || view === 'both') return true;
  return view === mode;
}

/**
 * Shortest-path BFS over undirected scene edges so multi-hop flows (e.g. tester -> sw -> srv)
 * travel smoothly along defined network links.
 */
export function findEdgeNodePath(
  edges: Array<{ from: string; to: string }>,
  fromId: string,
  toId: string,
): string[] {
  if (fromId === toId) return [fromId];

  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    const fromNeighbors = adjacency.get(edge.from) ?? [];
    fromNeighbors.push(edge.to);
    adjacency.set(edge.from, fromNeighbors);

    const toNeighbors = adjacency.get(edge.to) ?? [];
    toNeighbors.push(edge.from);
    adjacency.set(edge.to, toNeighbors);
  }

  const queue: string[][] = [[fromId]];
  const visited = new Set<string>([fromId]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    const neighbors = adjacency.get(current) ?? [];

    for (const neighbor of neighbors) {
      if (neighbor === toId) {
        return [...path, neighbor];
      }
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }

  // Fallback direct hop if nodes are not linked via edges.
  return [fromId, toId];
}

function edgePairKey(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

export function getEffectiveSceneContent(
  scene: Scene,
  viewMode: PlayerViewMode,
  language: LanguageCode = 'en',
) {
  const override = viewMode === 'defender' ? scene.defenderOverride : undefined;
  const baseMetrics = override?.metrics ?? scene.metrics;
  const baseTimeline = override?.timeline ?? scene.timeline;
  const baseLogs = override?.logs ?? scene.logs ?? [];
  const rawNarration = override?.narration ?? scene.narration;

  return {
    metrics: baseMetrics,
    timeline: baseTimeline.filter((act) => matchesView(act.view, viewMode)),
    logs: baseLogs.filter((entry) => matchesView(entry.view, viewMode)),
    narrationText: resolveLocalizedText(rawNarration, language),
  };
}

export function getSceneTimelineDuration(scene: Scene, viewMode: PlayerViewMode): number {
  const { timeline } = getEffectiveSceneContent(scene, viewMode);
  let maxTime = scene.durationSec ?? 5.5;

  for (const act of timeline) {
    const span =
      act.action === 'flow'
        ? (act.duration ?? 1.8)
        : act.action === 'highlight'
          ? (act.duration ?? 2.0)
          : 1.2;
    maxTime = Math.max(maxTime, act.at + span);
  }

  return maxTime;
}

export function evaluateSceneAt(
  scene: Scene,
  elapsedSec: number,
  viewMode: PlayerViewMode,
  language: LanguageCode = 'en',
  includeRestingFlows = false,
): EvaluatedSceneState {
  const {
    metrics: baseMetrics,
    timeline,
    logs,
    narrationText,
  } = getEffectiveSceneContent(scene, viewMode, language);
  const timelineDurationSec = getSceneTimelineDuration(scene, viewMode);

  const metrics: Metric[] = baseMetrics.map((m) => ({ ...m }));
  const nodeMap = new Map<string, StageNode>();

  for (const node of scene.nodes) {
    nodeMap.set(node.id, {
      id: node.id,
      kind: node.kind,
      label: node.label,
      sub: node.sub,
      x: node.x,
      y: node.y,
      tone: node.tone,
      state: 'idle',
      visible: node.hiddenInitially ? false : true,
      progress: node.progress ? { ...node.progress } : undefined,
    });
  }

  const activeEdgePairs = new Set<string>();
  const flows: StagePacketFlow[] = [];
  const codeByKey = new Map<string, StageCodeCallout>();

  const sortedTimeline: TimelineAction[] = [...timeline].sort((a, b) => a.at - b.at);

  for (let idx = 0; idx < sortedTimeline.length; idx += 1) {
    const act = sortedTimeline[idx];
    if (act.at > elapsedSec) continue;

    switch (act.action) {
      case 'metric': {
        if (metrics[act.index]) {
          metrics[act.index] = { ...metrics[act.index], value: act.value };
        }
        break;
      }
      case 'show': {
        const node = nodeMap.get(act.target);
        if (node) node.visible = true;
        break;
      }
      case 'hide': {
        const node = nodeMap.get(act.target);
        if (node) node.visible = false;
        break;
      }
      case 'highlight': {
        const duration = act.duration ?? 2.2;
        const node = nodeMap.get(act.target);
        if (node && elapsedSec <= act.at + duration) {
          if (node.state === 'idle') node.state = 'highlighted';
          if (act.tone) node.tone = act.tone;
        }
        break;
      }
      case 'alert': {
        const node = nodeMap.get(act.target);
        if (node) {
          node.state = 'alert';
        }
        break;
      }
      case 'block': {
        const node = nodeMap.get(act.target);
        if (node) {
          node.state = 'blocked';
        }
        break;
      }
      case 'progress': {
        const node = nodeMap.get(act.target);
        if (node) {
          node.progress = {
            label: act.label ?? node.progress?.label ?? 'Progress',
            value: act.value,
            max: node.progress?.max ?? 100,
          };
        }
        break;
      }
      case 'code': {
        const key = act.anchor
          ? `anchor:${act.anchor}`
          : typeof act.x === 'number' && typeof act.y === 'number'
            ? `pos:${act.x},${act.y}`
            : `slot:${idx}`;
        codeByKey.set(key, {
          id: `code-${idx}-${key}`,
          header: act.header ?? 'MESSAGES[]',
          text: act.text,
          anchorNodeId: act.anchor,
          x: act.x,
          y: act.y,
          tone: act.tone ?? 'default',
        });
        break;
      }
      case 'flow': {
        const duration = act.duration ?? 1.8;
        const end = act.at + duration;
        if (elapsedSec <= end) {
          const hopIds = findEdgeNodePath(scene.edges, act.from, act.to);
          const points: Point2D[] = [];

          for (const id of hopIds) {
            const n = nodeMap.get(id);
            if (n) {
              points.push(getIsoBoxPolygons(n.x, n.y).anchorCenter);
            }
          }

          for (let h = 0; h < hopIds.length - 1; h += 1) {
            activeEdgePairs.add(edgePairKey(hopIds[h], hopIds[h + 1]));
          }

          if (points.length >= 2) {
            const progress = Math.max(0, Math.min(1, (elapsedSec - act.at) / duration));
            flows.push({
              id: `flow-${idx}-${act.from}-${act.to}`,
              points,
              progress,
              pill: act.pill,
              tone: act.tone ?? 'blue',
            });
          }
        }
        break;
      }
    }
  }

  const nodes = Array.from(nodeMap.values());
  const blockedNodes = new Set(
    nodes.filter((n) => n.state === ('blocked' as NodeVisualState)).map((n) => n.id),
  );

  const edges: StageEdge[] = scene.edges.map((edge) => ({
    from: edge.from,
    to: edge.to,
    dashed: edge.dashed,
    label: edge.label,
    active: activeEdgePairs.has(edgePairKey(edge.from, edge.to)),
    blocked: blockedNodes.has(edge.from) || blockedNodes.has(edge.to),
  }));

  const visibleLogs = logs.filter((entry) => entry.at === undefined || entry.at <= elapsedSec);

  if (includeRestingFlows && flows.length === 0) {
    const flowActions = sortedTimeline.filter((act) => act.action === 'flow');
    const latestFlow = flowActions[flowActions.length - 1];
    if (latestFlow && latestFlow.action === 'flow') {
      const hopIds = findEdgeNodePath(scene.edges, latestFlow.from, latestFlow.to);
      const points: Point2D[] = [];
      for (const id of hopIds) {
        const n = nodeMap.get(id);
        if (n) points.push(getIsoBoxPolygons(n.x, n.y).anchorCenter);
      }
      if (points.length >= 2) {
        flows.push({
          id: `resting-flow-${latestFlow.from}-${latestFlow.to}`,
          points,
          progress: 0.72,
          pill: latestFlow.pill,
          tone: latestFlow.tone ?? 'blue',
        });
      }
    }
  }

  return {
    metrics,
    nodes,
    edges,
    flows,
    codeCards: Array.from(codeByKey.values()).slice(-2),
    logs: visibleLogs,
    narrationText,
    timelineDurationSec,
  };
}
