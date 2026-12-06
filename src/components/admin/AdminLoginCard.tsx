'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function AdminLoginCard({ gate }: { gate: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, gate }),
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setError(json.error?.message || 'Invalid email or password.');
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError('Unable to reach sign-in service.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-canvas px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-hairline bg-card p-6 shadow-[0_14px_40px_rgba(31,27,22,0.07)] sm:p-8">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/avsarpath.png"
            alt="AvsarPath"
            width={104}
            height={40}
            className="h-9 w-auto shrink-0 object-contain"
          />
          <div>
            <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-ink">
              AvsarPath Editorial Console
            </h1>
            <p className="text-xs text-ink-muted">Protected internal publishing desk</p>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-ink-secondary">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-control bg-subtle px-3.5 text-sm text-ink focus:border-ember focus:bg-card"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-ink-secondary"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1.5 min-h-11 w-full rounded-xl border border-control bg-subtle px-3.5 text-sm text-ink focus:border-ember focus:bg-card"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-ember px-5 text-sm font-semibold text-ink transition-colors hover:bg-ember-hover disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In to Console'}
          </button>
        </form>
      </section>
    </div>
  );
}
