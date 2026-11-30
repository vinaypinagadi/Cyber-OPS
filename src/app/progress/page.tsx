import { ProgressDashboard } from '@/components/ui/ProgressDashboard';
import { getAllLessons } from '@/lib/content/loader';

export const metadata = {
  title: 'Local Progress (IndexedDB)',
  description: 'View and back up your CyberOPS learning progress stored locally in IndexedDB.',
};

export default function ProgressPage() {
  const lessons = getAllLessons().map((l) => ({
    id: l.id,
    route: l.route,
    title: l.title,
    module: l.module,
    sceneCount: l.scenes.length,
  }));

  return <ProgressDashboard lessons={lessons} />;
}
