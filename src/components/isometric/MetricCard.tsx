'use client';

import { motion } from 'framer-motion';

export interface MetricCardProps {
  label: string;
  value: string;
  accent?: 'default' | 'alert' | 'success';
}

export function MetricCard({ label, value, accent = 'default' }: MetricCardProps) {
  const valueColor =
    accent === 'alert'
      ? 'text-red-600 dark:text-red-400'
      : accent === 'success'
        ? 'text-emerald-700 dark:text-emerald-400'
        : 'text-[var(--text-primary)]';

  return (
    <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 shadow-2xs md:min-w-[100px] md:px-3">
      <span className="truncate text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
        {label}
      </span>
      <motion.span
        key={`${label}-${value}`}
        initial={{ opacity: 0.65, y: 2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`mt-0.5 font-mono text-base font-bold tabular-nums sm:text-lg ${valueColor}`}
      >
        {value}
      </motion.span>
    </div>
  );
}
