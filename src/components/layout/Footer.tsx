import Link from 'next/link';
import { publicEnv } from '@/lib/env';

export function Footer() {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-hairline bg-card text-ink-secondary">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/avsarpath.png"
                alt={`${appName}.com`}
                width={116}
                height={45}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-secondary">
              {appName}.com is an independent Indian public-exam directory with traceable official
              sources, verified fees, important dates, and provenance timestamps.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink">Exam Discovery</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/#select-exam" className="hover:text-ember-text hover:underline">
                  Select Your Exam
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-ember-text hover:underline">
                  Search Exams &amp; Categories
                </Link>
              </li>
              <li>
                <Link href="/authorities" className="hover:text-ember-text hover:underline">
                  Official Conducting Authorities
                </Link>
              </li>
              <li>
                <Link href="/exams" className="hover:text-ember-text hover:underline">
                  All Exam Updates
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink">
              Trust &amp; Policies
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-ember-text hover:underline">
                  About {appName}
                </Link>
              </li>
              <li>
                <Link href="/how-we-verify" className="hover:text-ember-text hover:underline">
                  How We Verify
                </Link>
              </li>
              <li>
                <Link href="/correction-policy" className="hover:text-ember-text hover:underline">
                  Correction Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-ember-text hover:underline">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ember-text hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ember-text hover:underline">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ember-text hover:underline">
                  Contact &amp; Report Issue
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-hairline bg-canvas p-4 text-xs leading-relaxed text-ink-secondary">
          <strong className="text-ink">Disclaimer:</strong> {appName} ({appName}.com) is an
          independent information platform and is <strong className="text-ink">not</strong>{' '}
          affiliated with SSC, IBPS, SBI, RRB, UPSC, state commissions, or any government
          department. We do not submit applications or process candidate results. Always verify
          final details on the official authority website; the official notice prevails.
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-hairline pt-6 text-xs text-ink-secondary sm:flex-row">
          <p>
            © {currentYear} {appName} ({appName}.com). All rights reserved.
          </p>
          <p>Independent Indian Public Exam Information Platform.</p>
        </div>
      </div>
    </footer>
  );
}
