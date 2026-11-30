import { HomeDashboard } from '@/components/ui/HomeDashboard';
import { getAllCheatSheets, getAllLessons, getAllModules } from '@/lib/content/loader';

export default function HomePage() {
  const modules = getAllModules();
  const lessons = getAllLessons().map((lesson) => ({
    id: lesson.id,
    route: lesson.route,
    module: lesson.module,
    title: lesson.title,
    description: lesson.description,
    level: lesson.level,
    scenario: lesson.scenario,
    sceneCount: lesson.scenes.length,
    estimatedMinutes: lesson.estimatedMinutes,
  }));
  const cheatSheets = getAllCheatSheets().map((s) => ({
    id: s.id,
    title: s.title,
    summary: s.summary,
    tags: s.tags,
  }));

  return <HomeDashboard modules={modules} lessons={lessons} cheatSheets={cheatSheets} />;
}
