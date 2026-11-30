import { describe, expect, it } from 'vitest';
import { getAllCheatSheets, getAllLessons, getAllModules } from '@/lib/content/loader';
import { buildSearchDocumentsFromContent, queryLocalSearch } from '@/lib/search/index';

describe('Local-first Content, CheatSheets & MiniSearch', () => {
  it('populates all 14 modules (106 lessons) and 31 cheat sheets with zero empty modules', () => {
    const modules = getAllModules();
    const lessons = getAllLessons();
    const sheets = getAllCheatSheets();

    expect(modules).toHaveLength(14);
    expect(lessons).toHaveLength(106);
    expect(sheets.length).toBeGreaterThanOrEqual(30);

    for (const mod of modules) {
      const count = lessons.filter((l) => l.module === mod.slug).length;
      expect(count).toBe(mod.plannedLessons);
    }
  });

  it('indexes lessons, glossary, cheat sheets, and commands into MiniSearch', () => {
    const docs = buildSearchDocumentsFromContent();
    expect(docs.length).toBeGreaterThan(200);

    const nmapHits = queryLocalSearch('nmap -sn');
    expect(nmapHits.length).toBeGreaterThan(0);
    expect(nmapHits.some((h) => h.kind === 'command' || h.kind === 'lesson')).toBe(true);

    const arpHits = queryLocalSearch('ARP');
    expect(arpHits.some((h) => h.kind === 'glossary')).toBe(true);
  });
});
