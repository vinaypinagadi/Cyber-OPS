import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { CheatSheetSchema, type CheatSheet } from '@/lib/schema/cheatsheet';
import { LessonSchema, ModuleSlugSchema, type Lesson, type ModuleSlug } from '@/lib/schema/lesson';

export interface GlossaryEntry {
  term: string;
  short: string;
  detail: string;
}

export const ModuleMetaSchema = z.object({
  order: z.number().int().positive(),
  slug: ModuleSlugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  plannedLessons: z.number().int().positive(),
  topics: z.array(z.string().min(1)).min(1),
});

export type ModuleMeta = z.infer<typeof ModuleMetaSchema>;

const CONTENT_DIR = path.join(process.cwd(), 'content');
const LESSONS_DIR = path.join(CONTENT_DIR, 'lessons');
const CHEATSHEETS_DIR = path.join(CONTENT_DIR, 'cheatsheets');
const GLOSSARY_FILE = path.join(CONTENT_DIR, 'glossary.json');
const MODULES_FILE = path.join(CONTENT_DIR, 'modules.json');

function collectJsonFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJsonFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(full);
    }
  }
  return files.sort();
}

export function getAllModules(): ModuleMeta[] {
  if (!fs.existsSync(MODULES_FILE)) return [];
  const raw = fs.readFileSync(MODULES_FILE, 'utf-8');
  const parsed = z.array(ModuleMetaSchema).parse(JSON.parse(raw));
  return parsed.sort((a, b) => a.order - b.order);
}

export function getModuleBySlug(slug: string): ModuleMeta | null {
  return getAllModules().find((m) => m.slug === slug) ?? null;
}

export function getAllLessons(): Lesson[] {
  const files = collectJsonFiles(LESSONS_DIR);
  const lessons: Lesson[] = [];
  const seenIds = new Set<string>();
  const seenRoutes = new Set<string>();

  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf-8');
    const parsedJson = JSON.parse(raw) as unknown;
    const lesson = LessonSchema.parse(parsedJson);

    if (seenIds.has(lesson.id)) {
      throw new Error(`Duplicate lesson id "${lesson.id}" in ${file}`);
    }
    if (seenRoutes.has(lesson.route)) {
      throw new Error(`Duplicate lesson route "${lesson.route}" in ${file}`);
    }
    seenIds.add(lesson.id);
    seenRoutes.add(lesson.route);
    lessons.push(lesson);
  }

  return lessons;
}

export function getLessonsByModule(moduleSlug: ModuleSlug): Lesson[] {
  return getAllLessons().filter((l) => l.module === moduleSlug);
}

export function getLessonBySlug(slugSegments: string[]): Lesson | null {
  const route = slugSegments.join('/').toLowerCase();
  const lessons = getAllLessons();
  return lessons.find((l) => l.route === route) ?? null;
}

export function getAllCheatSheets(): CheatSheet[] {
  const files = collectJsonFiles(CHEATSHEETS_DIR);
  const sheets: CheatSheet[] = [];
  const seenIds = new Set<string>();

  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf-8');
    const parsedJson = JSON.parse(raw) as unknown;
    const sheet = CheatSheetSchema.parse(parsedJson);

    if (seenIds.has(sheet.id)) {
      throw new Error(`Duplicate cheat sheet id "${sheet.id}" in ${file}`);
    }
    seenIds.add(sheet.id);
    sheets.push(sheet);
  }

  return sheets;
}

export function getCheatSheetById(id: string): CheatSheet | null {
  return getAllCheatSheets().find((s) => s.id === id) ?? null;
}

export function getGlossaryMap(): Record<string, GlossaryEntry> {
  if (!fs.existsSync(GLOSSARY_FILE)) return {};
  const raw = fs.readFileSync(GLOSSARY_FILE, 'utf-8');
  return JSON.parse(raw) as Record<string, GlossaryEntry>;
}
