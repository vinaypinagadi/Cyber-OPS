import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonPlayer } from '@/components/player/LessonPlayer';
import { getAllLessons, getGlossaryMap, getLessonBySlug } from '@/lib/content/loader';

export function generateStaticParams() {
  return getAllLessons().map((lesson) => ({
    slug: lesson.route.split('/'),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) {
    return { title: 'Lesson Not Found' };
  }
  return {
    title: lesson.title,
    description: lesson.description,
  };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const lessons = getAllLessons();
  const lessonIndex = lessons.findIndex((l) => l.route === slug.join('/').toLowerCase());
  if (lessonIndex === -1) {
    notFound();
  }

  const lesson = lessons[lessonIndex];
  const next = lessons[(lessonIndex + 1) % lessons.length];
  const nextLesson =
    lessons.length > 1 && next.id !== lesson.id ? { route: next.route, title: next.title } : null;

  const glossaryMap = getGlossaryMap();

  return <LessonPlayer lesson={lesson} glossaryMap={glossaryMap} nextLesson={nextLesson} />;
}
