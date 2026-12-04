import { publicEnv } from '@/lib/env';

export default function HomePage() {
  return (
    <section className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
          Project Foundation Ready
        </p>
        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {publicEnv.NEXT_PUBLIC_APP_NAME} — Public Opportunity Discovery
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-700">
          Base workspace setup is complete for the Next.js App Router frontend, Tailwind CSS design
          tokens, TypeScript contracts, and testing toolchain.
        </p>

        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Independent Information Notice:</strong> {publicEnv.NEXT_PUBLIC_APP_NAME} is not a
          government website and does not submit applications or process candidate results.
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Environment Configured</h2>
          <dl className="mt-3 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-slate-700">API Base URL</dt>
              <dd className="truncate font-mono text-xs">{publicEnv.NEXT_PUBLIC_API_BASE_URL}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-slate-700">Display Timezone</dt>
              <dd className="font-mono text-xs">{publicEnv.NEXT_PUBLIC_TIMEZONE}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Current Build Phase</h2>
          <p className="mt-2 text-sm text-slate-600">
            Phase 1 public website baseline is initialized. Feature pages, hubs, search, and
            opportunity detail views are ready to be implemented next.
          </p>
        </div>
      </div>
    </section>
  );
}
