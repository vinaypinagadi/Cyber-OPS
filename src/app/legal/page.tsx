import { Award, Scale, ShieldCheck } from 'lucide-react';

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--badge-defence-bg)] px-3 py-1 text-xs font-bold tracking-wider text-[var(--badge-defence-text)] uppercase">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Code of Conduct &amp; Legal Policy
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Authorised Testing Only — Ethics &amp; Lab Safety
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          CyberOPS is an educational, defensive-first learning platform for college students and
          educators. Every scenario runs conceptually inside fictional lab environments such as{' '}
          <strong>Orbit Bank</strong> (<code className="font-mono">192.168.56.0/24</code> and{' '}
          <code className="font-mono">10.10.0.0/16</code>).
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <Scale className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              Authorised Scope &amp; Law
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <li>
                Only test systems you personally own or have explicit written permission to assess.
              </li>
              <li>
                Practice exclusively inside isolated VirtualBox/VMware host-only labs, DVWA,
                Metasploitable, OWASP Juice Shop, or your own dedicated lab router.
              </li>
              <li>
                Unauthorised scanning or access violates laws including the Computer Fraud and Abuse
                Act (US), Computer Misuse Act (UK), and Information Technology Act (India).
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <Award className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              Responsible Disclosure &amp; Careers
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <li>
                If you discover a vulnerability in real software, follow coordinated vulnerability
                disclosure via the vendor&apos;s security.txt or bug bounty policy without accessing
                user data.
              </li>
              <li>
                Ethical skills map directly to defensive certifications such as CompTIA Security+,
                CySA+, ISC2 CC, BTL1, and OSCP/PNPT lab tracks.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
