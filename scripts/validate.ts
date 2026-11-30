import {
  getAllCheatSheets,
  getAllLessons,
  getAllModules,
  getGlossaryMap,
} from '../src/lib/content/loader';

function main() {
  const modules = getAllModules();
  const lessons = getAllLessons();
  const cheatSheets = getAllCheatSheets();
  const glossary = getGlossaryMap();

  const errors: string[] = [];
  const lessonIds = new Set(lessons.map((l) => l.id));

  for (const lesson of lessons) {
    for (const term of lesson.glossary) {
      if (!glossary[term]) {
        errors.push(`Lesson "${lesson.id}" references missing glossary term "${term}".`);
      }
    }
  }

  for (const sheet of cheatSheets) {
    for (const related of sheet.relatedLessons) {
      if (!lessonIds.has(related)) {
        errors.push(`Cheat sheet "${sheet.id}" references missing lesson "${related}".`);
      }
    }
  }

  if (errors.length > 0) {
    console.error('[validate] Failed with reference errors:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[validate] OK — ${modules.length} modules, ${lessons.length} lessons, ${cheatSheets.length} cheat sheets, ${Object.keys(glossary).length} glossary terms.`,
  );
}

main();
