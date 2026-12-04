import Link from 'next/link';
import { publicEnv } from '@/lib/env';

export function Footer() {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-700">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-base font-bold text-slate-900">{appName}</p>
            <p className="mt-2 text-sm text-slate-600">
              An independent Indian public-opportunity discovery platform with traceable official
              sources and visible verification status.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Categories</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/jobs/ssc" className="hover:text-blue-800 hover:underline">
                  SSC Jobs &amp; Exams
                </Link>
              </li>
              <li>
                <Link href="/jobs/banking" className="hover:text-blue-800 hover:underline">
                  Banking (IBPS &amp; SBI)
                </Link>
              </li>
              <li>
                <Link href="/jobs/railways" className="hover:text-blue-800 hover:underline">
                  Railways (RRB)
                </Link>
              </li>
              <li>
                <Link href="/jobs/rajasthan" className="hover:text-blue-800 hover:underline">
                  Rajasthan State
                </Link>
              </li>
              <li>
                <Link href="/jobs/haryana" className="hover:text-blue-800 hover:underline">
                  Haryana State
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Updates &amp; Learning</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/admit-cards" className="hover:text-blue-800 hover:underline">
                  Admit Cards
                </Link>
              </li>
              <li>
                <Link href="/answer-keys" className="hover:text-blue-800 hover:underline">
                  Answer Keys
                </Link>
              </li>
              <li>
                <Link href="/results" className="hover:text-blue-800 hover:underline">
                  Results
                </Link>
              </li>
              <li>
                <Link href="/scholarships" className="hover:text-blue-800 hover:underline">
                  Scholarships
                </Link>
              </li>
              <li>
                <Link href="/authorities" className="hover:text-blue-800 hover:underline">
                  Official Authorities
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-blue-800 hover:underline">
                  Preparation Guides
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Trust &amp; Policies</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-blue-800 hover:underline">
                  About {appName}
                </Link>
              </li>
              <li>
                <Link href="/how-we-verify" className="hover:text-blue-800 hover:underline">
                  How We Verify
                </Link>
              </li>
              <li>
                <Link href="/correction-policy" className="hover:text-blue-800 hover:underline">
                  Correction Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-blue-800 hover:underline">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-blue-800 hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-800 hover:underline">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-800 hover:underline">
                  Contact &amp; Report Issue
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <strong>Disclaimer:</strong> {appName} is an independent information platform and is{' '}
          <strong>not</strong> affiliated with SSC, IBPS, SBI, RRB, UPSC, state commissions, or any
          government department. We do not submit applications or process candidate results. Always
          verify final details on the official authority website; the official notice prevails.
        </div>
      </div>
    </footer>
  );
}
