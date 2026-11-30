import { GlossaryDirectory } from '@/components/ui/GlossaryDirectory';
import { getGlossaryMap } from '@/lib/content/loader';

export default function GlossaryPage() {
  const glossaryMap = getGlossaryMap();
  const entries = Object.values(glossaryMap).sort((a, b) => a.term.localeCompare(b.term));

  return (
    <div className="space-y-6">
      <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Cybersecurity Glossary
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Plain-English definitions referenced across Orbit Bank lessons and cheat sheets.
        </p>
      </section>

      <GlossaryDirectory entries={entries} />
    </div>
  );
}
