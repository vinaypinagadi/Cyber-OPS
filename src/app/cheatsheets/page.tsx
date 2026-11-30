import { CheatSheetLibrary } from '@/components/cheatsheets/CheatSheetLibrary';
import { getAllCheatSheets } from '@/lib/content/loader';

export const metadata = {
  title: 'Cheat Sheets Library',
  description:
    'Searchable, printable cybersecurity command & concept cheat sheets with defensive telemetry notes.',
};

export default function CheatSheetsPage() {
  const sheets = getAllCheatSheets();

  return (
    <div className="space-y-6">
      <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          CyberOPS Cheat Sheet Library
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Verified lab commands, plain-English explanations, what defenders see in logs, and
          one-page printable references.
        </p>
      </section>

      <CheatSheetLibrary sheets={sheets} />
    </div>
  );
}
