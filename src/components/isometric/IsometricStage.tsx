'use client';

import { MotionConfig } from 'framer-motion';
import {
  getIsoBoxPolygons,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  type NodeKind,
  type NodeTone,
  type Point2D,
} from './geometry';
import { Connector } from './Connector';
import { IsoBox, type NodeVisualState } from './IsoBox';
import { Packet } from './Packet';
import { CodeCard } from './CodeCard';
import { Zone } from './Zone';
import type { PillTone } from './Pill';

export interface StageZone {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: NodeTone;
}

export interface StageNode {
  id: string;
  kind: NodeKind;
  label: string;
  sub?: string;
  x: number;
  y: number;
  tone?: NodeTone;
  state?: NodeVisualState;
  visible?: boolean;
  progress?: {
    label: string;
    value: number;
    max?: number;
  };
}

export interface StageEdge {
  from: string;
  to: string;
  dashed?: boolean;
  active?: boolean;
  blocked?: boolean;
  label?: string;
}

export interface StagePacketFlow {
  id: string;
  points: Point2D[];
  progress: number;
  pill?: string;
  tone?: PillTone;
}

export interface StageCodeCallout {
  id: string;
  header?: string;
  text: string;
  anchorNodeId?: string;
  x?: number;
  y?: number;
  tone?: 'default' | 'alert' | 'defence';
}

export interface IsometricStageProps {
  zones?: StageZone[];
  nodes: StageNode[];
  edges: StageEdge[];
  flows?: StagePacketFlow[];
  codeCards?: StageCodeCallout[];
  reducedMotion?: boolean;
  ariaLabel?: string;
}

export function IsometricStage({
  zones = [],
  nodes,
  edges,
  flows = [],
  codeCards = [],
  reducedMotion = false,
  ariaLabel = 'Interactive network architecture diagram',
}: IsometricStageProps) {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  const getAnchorPosition = (callout: StageCodeCallout): { leftPct: number; topPct: number } => {
    if (typeof callout.x === 'number' && typeof callout.y === 'number') {
      return {
        leftPct: Math.max(2, Math.min(68, (callout.x / STAGE_WIDTH) * 100)),
        topPct: Math.max(2, Math.min(72, (callout.y / STAGE_HEIGHT) * 100)),
      };
    }

    const anchorNode = callout.anchorNodeId ? nodeMap.get(callout.anchorNodeId) : undefined;
    if (!anchorNode) {
      return { leftPct: 3, topPct: 3 };
    }

    const rawX = Math.max(16, Math.min(STAGE_WIDTH - 255, anchorNode.x - 105));
    const rawY =
      anchorNode.y > 220
        ? Math.max(12, anchorNode.y - 135)
        : Math.min(STAGE_HEIGHT - 115, anchorNode.y + 68);

    return {
      leftPct: (rawX / STAGE_WIDTH) * 100,
      topPct: (rawY / STAGE_HEIGHT) * 100,
    };
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="space-y-3">
        <div className="relative w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
          <svg
            viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
            className="block h-auto w-full select-none"
            role="img"
            aria-label={ariaLabel}
          >
            <defs>
              <pattern id="cyberops-iso-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="var(--stage-grid)" />
              </pattern>
            </defs>

            <rect width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="url(#cyberops-iso-dots)" />

            {/* Network Boundaries / Zones */}
            {zones.map((zone) => (
              <Zone
                key={zone.id}
                id={zone.id}
                label={zone.label}
                x={zone.x}
                y={zone.y}
                width={zone.width}
                height={zone.height}
                tone={zone.tone}
              />
            ))}

            {/* Connector Edges */}
            {edges.map((edge, idx) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;
              if (fromNode.visible === false || toNode.visible === false) return null;

              const fromAnchor = getIsoBoxPolygons(fromNode.x, fromNode.y).anchorCenter;
              const toAnchor = getIsoBoxPolygons(toNode.x, toNode.y).anchorCenter;

              return (
                <Connector
                  key={`${edge.from}-${edge.to}-${idx}`}
                  from={fromAnchor}
                  to={toAnchor}
                  dashed={edge.dashed}
                  active={edge.active}
                  blocked={edge.blocked}
                  label={edge.label}
                />
              );
            })}

            {/* Isometric Nodes */}
            {nodes.map((node) => (
              <IsoBox
                key={node.id}
                id={node.id}
                kind={node.kind}
                label={node.label}
                sub={node.sub}
                x={node.x}
                y={node.y}
                tone={node.tone}
                state={node.state}
                visible={node.visible}
                progress={node.progress}
              />
            ))}

            {/* Animated Packets & Riding Pills */}
            {flows.map((flow) => (
              <Packet
                key={flow.id}
                points={flow.points}
                progress={flow.progress}
                pill={flow.pill}
                tone={flow.tone}
                reducedMotion={reducedMotion}
              />
            ))}
          </svg>

          {/* Desktop/Tablet anchored CodeCard callouts */}
          {codeCards.length > 0 && (
            <div className="pointer-events-none absolute inset-0 hidden md:block">
              {codeCards.map((card) => {
                const pos = getAnchorPosition(card);
                return (
                  <div
                    key={card.id}
                    className="pointer-events-auto absolute max-w-[250px]"
                    style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                  >
                    <CodeCard header={card.header} text={card.text} tone={card.tone} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Mobile & Narrow Tablet readable CodeCard stack */}
        {codeCards.length > 0 && (
          <div className="grid gap-2 md:hidden">
            {codeCards.map((card) => (
              <CodeCard
                key={`${card.id}-mobile`}
                header={card.header}
                text={card.text}
                tone={card.tone}
              />
            ))}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
