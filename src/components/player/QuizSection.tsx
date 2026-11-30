'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '@/lib/schema/lesson';
import { usePlayerStore } from '@/lib/store/playerStore';

export interface QuizSectionProps {
  lessonId: string;
  questions: QuizQuestion[];
  nextLesson?: { route: string; title: string } | null;
}

export function QuizSection({ lessonId, questions, nextLesson }: QuizSectionProps) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const saveQuizResult = usePlayerStore((s) => s.saveQuizResult);
  const storedProgress = usePlayerStore((s) => s.progressByLesson[lessonId]);

  const allAnswered = Object.keys(selected).length === questions.length;
  const score = questions.reduce((sum, q, idx) => (selected[idx] === q.answer ? sum + 1 : sum), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    setSubmitted(true);
    saveQuizResult(lessonId, score, questions.length);
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <section
      aria-labelledby="lesson-quiz-heading"
      className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h2
            id="lesson-quiz-heading"
            className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]"
          >
            <HelpCircle className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            Check Your Understanding ({questions.length} Questions)
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Answer every question and submit to record your score locally.
          </p>
        </div>

        {storedProgress?.quizScore !== undefined && (
          <span className="rounded-full bg-[var(--badge-defence-bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--badge-defence-text)]">
            Saved Best: {storedProgress.quizScore}/{storedProgress.quizTotal}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-6">
        {questions.map((question, qIdx) => {
          const chosen = selected[qIdx];
          return (
            <fieldset key={`${qIdx}-${question.q}`} className="space-y-2.5">
              <legend className="text-sm font-bold text-[var(--text-primary)]">
                {qIdx + 1}. {question.q}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {question.options.map((opt, optIdx) => {
                  const isChosen = chosen === optIdx;
                  const isCorrect = optIdx === question.answer;

                  let styleClass =
                    'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]';
                  if (submitted) {
                    if (isCorrect) {
                      styleClass =
                        'border-emerald-500 bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100';
                    } else if (isChosen && !isCorrect) {
                      styleClass =
                        'border-red-500 bg-red-50/90 text-red-950 dark:bg-red-950/40 dark:text-red-100';
                    }
                  } else if (isChosen) {
                    styleClass =
                      'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]';
                  }

                  return (
                    <label
                      key={`${qIdx}-${optIdx}`}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${styleClass}`}
                    >
                      <input
                        type="radio"
                        name={`quiz-q-${qIdx}`}
                        value={optIdx}
                        checked={isChosen}
                        disabled={submitted}
                        onChange={() => setSelected((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className="h-4 w-4 accent-[var(--accent-primary)]"
                      />
                      <span className="flex-1">{opt}</span>
                      {submitted && isCorrect && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                      )}
                      {submitted && isChosen && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                      )}
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <p className="rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Why:</strong> {question.why}
                </p>
              )}
            </fieldset>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          {!submitted ? (
            <button
              type="submit"
              disabled={!allAnswered}
              className="rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Submit Quiz
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="status"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 font-mono text-sm font-bold text-[var(--text-primary)]"
              >
                Score: {score} / {questions.length}
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retake Quiz
              </button>
            </div>
          )}

          {nextLesson && (
            <Link
              href={`/${nextLesson.route}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-soft)]"
            >
              <span>Next Lesson: {nextLesson.title}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </form>
    </section>
  );
}
