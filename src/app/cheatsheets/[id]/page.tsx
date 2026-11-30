import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CheatSheetDetail } from '@/components/cheatsheets/CheatSheetDetail';
import { getAllCheatSheets, getAllLessons, getCheatSheetById } from '@/lib/content/loader';

export function generateStaticParams() {
  return getAllCheatSheets().map((sheet) => ({ id: sheet.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const sheet = getCheatSheetById(id);
  if (!sheet) return { title: 'Cheat Sheet Not Found' };
  return {
    title: sheet.title,
    description: sheet.summary,
  };
}

export default async function CheatSheetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sheet = getCheatSheetById(id);
  if (!sheet) {
    notFound();
  }

  const allLessons = getAllLessons();
  const relatedLessons = sheet.relatedLessons
    .map((lessonId) => allLessons.find((l) => l.id === lessonId))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .map((l) => ({ id: l.id, title: l.title, route: l.route }));

  return <CheatSheetDetail sheet={sheet} relatedLessons={relatedLessons} />;
}
