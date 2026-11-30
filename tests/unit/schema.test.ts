import { describe, expect, it } from 'vitest';
import { getAllLessons, getGlossaryMap } from '@/lib/content/loader';
import { findDisallowedPublicIPs, LessonSchema, resolveLocalizedText } from '@/lib/schema/lesson';

function makeValidLesson(overrides: Record<string, unknown> = {}) {
  return {
    id: 'test-lesson',
    route: 'tools/nmap/test-lesson',
    module: 'tools',
    title: 'Test Lesson',
    description: 'Testing Zod validation',
    level: 'beginner',
    scenario: "Orbit Bank's lab network, 192.168.56.0/24",
    author: 'CyberOPS Curriculum Team',
    lastUpdated: '2026-11-29',
    scenes: [
      {
        type: 'concept',
        title: 'Who is on the network?',
        metrics: [
          { label: 'HOSTS FOUND', value: '0' },
          { label: 'PORTS OPEN', value: '-' },
          { label: 'ALERTS', value: '0' },
        ],
        nodes: [
          { id: 'tester', kind: 'laptop', label: 'Tester', sub: '192.168.56.15', x: 120, y: 260 },
          { id: 'sw', kind: 'switch', label: 'Switch', sub: 'lab network', x: 380, y: 210 },
          { id: 'srv', kind: 'server', label: 'Target', sub: '192.168.56.10', x: 640, y: 260 },
        ],
        edges: [
          { from: 'tester', to: 'sw' },
          { from: 'sw', to: 'srv' },
        ],
        timeline: [
          { at: 0, action: 'flow', from: 'tester', to: 'srv', pill: 'ARP who-has?' },
          { at: 2, action: 'metric', index: 0, value: '1' },
          { at: 2, action: 'code', text: 'nmap -sn 192.168.56.0/24', anchor: 'tester' },
        ],
        narration: { en: 'On a local network, ARP resolves who owns an IP address.' },
      },
      {
        type: 'recap',
        title: 'Recap',
        metrics: [
          { label: 'HOSTS FOUND', value: '1' },
          { label: 'PORTS OPEN', value: '-' },
          { label: 'ALERTS', value: '0' },
        ],
        nodes: [
          { id: 'tester', kind: 'laptop', label: 'Tester', sub: '192.168.56.15', x: 180, y: 240 },
          { id: 'srv', kind: 'server', label: 'Target', sub: '192.168.56.10', x: 580, y: 240 },
        ],
        edges: [{ from: 'tester', to: 'srv' }],
        timeline: [{ at: 0, action: 'highlight', target: 'srv' }],
        narration: 'Summary of ARP discovery in the lab.',
      },
    ],
    quiz: [
      { q: 'Q1', options: ['A', 'B'], answer: 0, why: 'Because A.' },
      { q: 'Q2', options: ['A', 'B'], answer: 1, why: 'Because B.' },
      { q: 'Q3', options: ['A', 'B'], answer: 0, why: 'Because A.' },
    ],
    glossary: ['ARP'],
    references: ['https://nmap.org/book/'],
    ...overrides,
  };
}

describe('LessonSchema safety and structure checks', () => {
  it('accepts a valid lesson with both localized and plain string narration', () => {
    const parsed = LessonSchema.parse(makeValidLesson());
    expect(parsed.id).toBe('test-lesson');
    expect(resolveLocalizedText(parsed.scenes[0].narration, 'en')).toContain('ARP');
    expect(resolveLocalizedText(parsed.scenes[0].narration, 'te')).toContain('ARP');
  });

  it('rejects an attack scene not immediately followed by detect or defence', () => {
    const invalid = makeValidLesson({
      scenes: [
        {
          type: 'attack',
          title: 'Scan',
          metrics: [
            { label: 'A', value: '1' },
            { label: 'B', value: '2' },
            { label: 'C', value: '3' },
          ],
          nodes: [{ id: 'a', kind: 'laptop', label: 'A', sub: '192.168.56.1', x: 100, y: 100 }],
          edges: [],
          timeline: [],
          narration: 'Attack scene.',
        },
        {
          type: 'recap',
          title: 'Recap',
          metrics: [
            { label: 'A', value: '1' },
            { label: 'B', value: '2' },
            { label: 'C', value: '3' },
          ],
          nodes: [{ id: 'a', kind: 'laptop', label: 'A', sub: '192.168.56.1', x: 100, y: 100 }],
          edges: [],
          timeline: [],
          narration: 'Recap.',
        },
      ],
    });
    expect(() => LessonSchema.parse(invalid)).toThrow(/Safety rule/);
  });

  it('rejects public non-lab IPv4 addresses', () => {
    expect(findDisallowedPublicIPs('ping 8.8.8.8')).toEqual(['8.8.8.8']);
    expect(findDisallowedPublicIPs('192.168.56.10 and 10.10.20.53')).toEqual([]);

    const badLesson = makeValidLesson({
      scenario: 'Testing public host 8.8.8.8',
    });
    expect(() => LessonSchema.parse(badLesson)).toThrow(/disallowed non-lab IPv4/);
  });

  it('requires quiz length between 3 and 5 and final scene type recap', () => {
    const shortQuiz = makeValidLesson({
      quiz: [{ q: 'Q1', options: ['A', 'B'], answer: 0, why: 'A' }],
    });
    expect(() => LessonSchema.parse(shortQuiz)).toThrow();

    const noRecap = makeValidLesson({
      scenes: [makeValidLesson().scenes[0]],
    });
    expect(() => LessonSchema.parse(noRecap)).toThrow(/recap/);
  });

  it('validates all lesson JSON files on disk and glossary definitions', () => {
    const lessons = getAllLessons();
    const glossary = getGlossaryMap();

    expect(lessons.length).toBeGreaterThanOrEqual(3);
    for (const lesson of lessons) {
      expect(lesson.scenes).toHaveLength(8);
      for (const term of lesson.glossary) {
        expect(glossary[term]).toBeDefined();
      }
    }
  });
});
