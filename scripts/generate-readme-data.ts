import fs from 'node:fs';
import path from 'node:path';
import { getAllModules, getAllLessons, getAllCheatSheets } from '../src/lib/content/loader';

const modules = getAllModules();
const lessons = getAllLessons();
const cheatSheets = getAllCheatSheets();

export interface TopicPayload {
  id: string;
  route: string;
  title: string;
  description: string;
  scenario: string;
  level: string;
  mitre: Array<{ id: string; name: string; tactic: string }>;
  concept: string;
  attackTitle: string;
  attack: string;
  defenceTitle: string;
  defence: string;
  command: string;
  commandExplain: string;
  commandOutput: string;
  log: string;
  nodes: string[];
}

export interface ModulePayload {
  slug: string;
  title: string;
  summary: string;
  order: number;
  topicCount: number;
  topics: TopicPayload[];
}

function getNarrationText(narration: unknown): string {
  if (!narration) return '';
  if (typeof narration === 'string') return narration;
  if (typeof narration === 'object' && narration !== null && 'en' in narration) {
    return String((narration as { en?: unknown }).en || '');
  }
  return '';
}

const extracted: ModulePayload[] = modules.map((m) => {
  const mLessons = lessons.filter((l) => l.module === m.slug);
  const mSheets = cheatSheets.filter((s) => s.module === m.slug);
  const allCmds = mSheets.flatMap((s) => s.groups.flatMap((g) => g.commands));

  return {
    slug: m.slug,
    title: m.title,
    summary: m.summary,
    order: m.order,
    topicCount: mLessons.length,
    topics: mLessons.map((l, index) => {
      const conceptScene = l.scenes.find((s) => s.type === 'concept') || l.scenes[0];
      const attackScene = l.scenes.find((s) => s.type === 'attack');
      const defenceScene = l.scenes.find((s) => s.type === 'defence');
      const allLogs = l.scenes.flatMap((s) => s.logs || []);
      const firstLog = allLogs[0];

      // Find best matching command from cheatsheet
      let matchedCmd = allCmds.find((c) => {
        const text = `${c.cmd} ${c.explain}`.toLowerCase();
        const keywords = l.route.replace(/-/g, ' ').split(/[/ ]/);
        return keywords.some((k) => k.length > 3 && text.includes(k));
      });

      if (!matchedCmd && allCmds.length > 0) {
        matchedCmd = allCmds[index % allCmds.length];
      }

      const defaultCmd = {
        cmd: `systemctl status orbit-${m.slug}.service`,
        explain: `Inspect runtime status and telemetry for ${l.title}.`,
        output: `● orbit-${m.slug}.service - Orbit Lab Active Defense\n   Loaded: loaded (/etc/systemd/system/orbit.service)\n   Active: active (running) [Zero-Trust Boundary OK]`,
      };

      const finalCmd = matchedCmd || defaultCmd;

      return {
        id: l.id,
        route: l.route,
        title: l.title,
        description: l.description,
        scenario: l.scenario,
        level: l.level,
        mitre: l.mitre ? l.mitre.map((x) => ({ id: x.techniqueId, name: x.techniqueName, tactic: x.tactic })) : [],
        concept: getNarrationText(conceptScene?.narration) || l.description,
        attackTitle: attackScene?.title || 'Threat Vector',
        attack: getNarrationText(attackScene?.narration) || 'Adversaries exploit configuration flaws or missing validation.',
        defenceTitle: defenceScene?.title || 'Defensive Mitigation',
        defence: getNarrationText(defenceScene?.narration) || 'Enforce zero-trust boundaries, input validation, and logging.',
        command: finalCmd.cmd,
        commandExplain: finalCmd.explain,
        commandOutput: finalCmd.output || `[OUTPUT] Execution verified. Exit code: 0 (OK)`,
        log: firstLog ? `[${firstLog.timestamp || '10:00:00'}] ${String(firstLog.source || 'SYS').toUpperCase()}: ${firstLog.message}` : '[10:00:00] SYS: Telemetry stream active on 10.10.30.40',
        nodes: (conceptScene?.nodes || []).slice(0, 4).map((n) => n.label),
      };
    }),
  };
});

const outputPath = path.join(process.cwd(), 'public', 'readme-topics.json');
fs.writeFileSync(outputPath, JSON.stringify(extracted, null, 2), 'utf-8');

// Also write a JS file that sets window.CYBER_OPS_README_DATA for direct offline inclusion
const jsOutputPath = path.join(process.cwd(), 'public', 'readme-topics.js');
fs.writeFileSync(jsOutputPath, `window.CYBER_OPS_README_DATA = ${JSON.stringify(extracted)};`, 'utf-8');

console.log('Successfully generated public/readme-topics.json and public/readme-topics.js with', extracted.length, 'modules and', extracted.reduce((sum, m) => sum + m.topics.length, 0), 'topics.');
