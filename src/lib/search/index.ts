import MiniSearch from 'minisearch';
import { getAllCheatSheets, getAllLessons, getGlossaryMap } from '@/lib/content/loader';

export interface SearchDocumentRecord {
  id: string;
  kind: 'lesson' | 'glossary' | 'cheatsheet' | 'command';
  title: string;
  subtitle: string;
  route: string;
  module: string;
  keywords: string;
  body: string;
}

let cachedIndex: {
  mini: MiniSearch<SearchDocumentRecord>;
  docsCount: number;
} | null = null;

export function buildSearchDocumentsFromContent(): SearchDocumentRecord[] {
  const docs: SearchDocumentRecord[] = [];
  const lessons = getAllLessons();
  const glossary = getGlossaryMap();
  const cheatSheets = getAllCheatSheets();

  for (const lesson of lessons) {
    docs.push({
      id: `lesson:${lesson.id}`,
      kind: 'lesson',
      title: lesson.title,
      subtitle: `${lesson.module.replace('-', ' ')} · ${lesson.level} · ${lesson.scenes.length} scenes`,
      route: `/${lesson.route}`,
      module: lesson.module,
      keywords: [lesson.submodule ?? '', lesson.scenario, ...lesson.glossary].join(' '),
      body: `${lesson.description} ${lesson.scenario}`,
    });
  }

  for (const [key, entry] of Object.entries(glossary)) {
    docs.push({
      id: `glossary:${key}`,
      kind: 'glossary',
      title: entry.term,
      subtitle: entry.short,
      route: `/glossary#${encodeURIComponent(key)}`,
      module: 'glossary',
      keywords: `${entry.term} ${entry.short}`,
      body: entry.detail,
    });
  }

  for (const sheet of cheatSheets) {
    docs.push({
      id: `cheatsheet:${sheet.id}`,
      kind: 'cheatsheet',
      title: sheet.title,
      subtitle: `Cheat Sheet · ${sheet.tags.join(', ')}`,
      route: `/cheatsheets/${sheet.id}`,
      module: sheet.module ?? 'cheatsheets',
      keywords: sheet.tags.join(' '),
      body: `${sheet.summary} ${sheet.whenToUse ?? ''}`,
    });

    sheet.groups.forEach((group, gIdx) => {
      group.commands.forEach((command, cIdx) => {
        docs.push({
          id: `command:${sheet.id}:${gIdx}:${cIdx}`,
          kind: 'command',
          title: command.cmd,
          subtitle: `${sheet.title} · ${group.name}`,
          route: `/cheatsheets/${sheet.id}`,
          module: sheet.module ?? 'cheatsheets',
          keywords: `${sheet.id} ${group.name} ${sheet.tags.join(' ')}`,
          body: `${command.explain} ${command.defenderSees ?? ''}`,
        });
      });
    });
  }

  return docs;
}

export function resetSearchIndexCache() {
  cachedIndex = null;
}

function getSearchEngine(): MiniSearch<SearchDocumentRecord> {
  if (cachedIndex) return cachedIndex.mini;

  const docs = buildSearchDocumentsFromContent();
  const mini = new MiniSearch<SearchDocumentRecord>({
    fields: ['title', 'subtitle', 'keywords', 'body'],
    storeFields: ['id', 'kind', 'title', 'subtitle', 'route', 'module', 'keywords', 'body'],
    searchOptions: {
      prefix: true,
      fuzzy: 0.2,
      boost: { title: 3, keywords: 2, subtitle: 1.5 },
    },
  });
  mini.addAll(docs);
  cachedIndex = { mini, docsCount: docs.length };
  return mini;
}

export function queryLocalSearch(query: string, limit = 16): SearchDocumentRecord[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const mini = getSearchEngine();
  const hits = mini.search(trimmed).slice(0, limit);

  return hits.map((hit) => ({
    id: String(hit.id),
    kind: hit.kind as SearchDocumentRecord['kind'],
    title: String(hit.title),
    subtitle: String(hit.subtitle),
    route: String(hit.route),
    module: String(hit.module),
    keywords: String(hit.keywords),
    body: String(hit.body),
  }));
}
