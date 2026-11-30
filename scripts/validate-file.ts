import fs from 'node:fs';
import { CheatSheetSchema } from '../src/lib/schema/cheatsheet';
import { LessonSchema } from '../src/lib/schema/lesson';

const [kind, ...files] = process.argv.slice(2);

if (!kind || !['lesson', 'cheatsheet'].includes(kind) || files.length === 0) {
  console.error('Usage: tsx scripts/validate-file.ts <lesson|cheatsheet> <file1.json> [...]');
  process.exit(1);
}

let failures = 0;

for (const file of files) {
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (kind === 'lesson') {
      const lesson = LessonSchema.parse(parsed);
      if (lesson.scenes.length !== 8) {
        throw new Error(`Expected 8 scenes in "${lesson.id}", got ${lesson.scenes.length}`);
      }
      console.log(
        `[ok] lesson ${lesson.id} (${lesson.scenes.length} scenes, ${lesson.quiz.length} quiz)`,
      );
    } else {
      const sheet = CheatSheetSchema.parse(parsed);
      console.log(`[ok] cheatsheet ${sheet.id} (${sheet.groups.length} groups)`);
    }
  } catch (err) {
    failures += 1;
    console.error(`[FAIL] ${file}:`, err instanceof Error ? err.message : err);
  }
}

if (failures > 0) {
  process.exit(1);
}
