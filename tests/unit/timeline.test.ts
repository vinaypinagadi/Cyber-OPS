import { describe, expect, it } from 'vitest';
import { evaluateSceneAt, findEdgeNodePath } from '@/lib/engine/timeline';
import type { Scene } from '@/lib/schema/lesson';

const sampleScene: Scene = {
  type: 'attack',
  title: 'Port Sweep',
  metrics: [
    { label: 'HOSTS', value: '0' },
    { label: 'PORTS', value: '0' },
    { label: 'ALERTS', value: '0' },
  ],
  nodes: [
    { id: 'tester', kind: 'laptop', label: 'Tester', sub: '192.168.56.15', x: 120, y: 240 },
    { id: 'sw', kind: 'switch', label: 'Switch', sub: 'L2', x: 380, y: 200 },
    { id: 'srv', kind: 'server', label: 'Target', sub: '192.168.56.10', x: 640, y: 240 },
    {
      id: 'siem',
      kind: 'siem',
      label: 'SIEM',
      sub: 'alerts',
      x: 380,
      y: 350,
      hiddenInitially: true,
    },
  ],
  edges: [
    { from: 'tester', to: 'sw' },
    { from: 'sw', to: 'srv' },
    { from: 'sw', to: 'siem', dashed: true },
  ],
  timeline: [
    { at: 0, action: 'flow', from: 'tester', to: 'srv', pill: 'SYN', duration: 2 },
    { at: 1.5, action: 'metric', index: 1, value: '3' },
    { at: 2, action: 'show', target: 'siem', view: 'defender' },
    { at: 2, action: 'alert', target: 'siem', view: 'defender' },
    { at: 2, action: 'block', target: 'srv', view: 'defender' },
    { at: 2, action: 'code', header: 'COMMAND', text: 'nmap -sS 192.168.56.10', anchor: 'tester' },
  ],
  logs: [
    {
      at: 0.5,
      source: 'firewall',
      severity: 'info',
      message: 'TCP SYN 192.168.56.15 -> 192.168.56.10',
    },
    {
      at: 2,
      source: 'siem',
      severity: 'alert',
      message: 'Scan threshold crossed',
      view: 'defender',
    },
  ],
  narration: { en: 'Packets cross the switch on their way to the target.' },
};

describe('Timeline Engine & Multi-hop Pathfinder', () => {
  it('finds multi-hop shortest path across edges in both directions', () => {
    expect(findEdgeNodePath(sampleScene.edges, 'tester', 'srv')).toEqual(['tester', 'sw', 'srv']);
    expect(findEdgeNodePath(sampleScene.edges, 'srv', 'tester')).toEqual(['srv', 'sw', 'tester']);
  });

  it('evaluates flows, active edges, metrics, code cards, and view filters', () => {
    const midAttacker = evaluateSceneAt(sampleScene, 1.0, 'attacker');
    expect(midAttacker.flows).toHaveLength(1);
    expect(midAttacker.flows[0].points).toHaveLength(3);
    expect(midAttacker.flows[0].progress).toBeCloseTo(0.5);
    expect(midAttacker.edges.filter((e) => e.active)).toHaveLength(2);
    expect(midAttacker.metrics[1].value).toBe('0');

    const endAttacker = evaluateSceneAt(sampleScene, 2.5, 'attacker');
    expect(endAttacker.metrics[1].value).toBe('3');
    expect(endAttacker.codeCards).toHaveLength(1);
    expect(endAttacker.nodes.find((n) => n.id === 'siem')?.visible).toBe(false);
    expect(endAttacker.logs).toHaveLength(1);

    const endDefender = evaluateSceneAt(sampleScene, 2.5, 'defender');
    expect(endDefender.nodes.find((n) => n.id === 'siem')?.visible).toBe(true);
    expect(endDefender.nodes.find((n) => n.id === 'siem')?.state).toBe('alert');
    expect(endDefender.nodes.find((n) => n.id === 'srv')?.state).toBe('blocked');
    expect(endDefender.logs).toHaveLength(2);
  });
});
