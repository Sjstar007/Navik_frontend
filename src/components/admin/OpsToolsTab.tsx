'use client';

import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import {
  adminProxyFetch,
  type AdminCorrectionReportItem,
  type AdminSourceEndpointItem,
} from './admin-types';

interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorEmail: string;
  metadata: unknown;
  createdAt: string;
}

export function OpsToolsTab({
  onJumpToExam,
  onChanged,
}: {
  onJumpToExam: (opportunityId: string) => void;
  onChanged: () => void;
}) {
  const [reports, setReports] = useState<AdminCorrectionReportItem[]>([]);
  const [sources, setSources] = useState<AdminSourceEndpointItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [checkingLinks, setCheckingLinks] = useState(false);
  const [linkCheckMsg, setLinkCheckMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [rep, src, logs] = await Promise.all([
      adminProxyFetch<AdminCorrectionReportItem[]>('correction-reports'),
      adminProxyFetch<AdminSourceEndpointItem[]>('sources'),
      adminProxyFetch<AuditLogEntry[]>('audit-logs'),
    ]);
    setReports(rep);
    setSources(src);
    setAuditLogs(logs);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleUpdateReport = async (
    id: string,
    status: AdminCorrectionReportItem['status'],
    note?: string,
  ) => {
    await adminProxyFetch(`correction-reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNote: note || null }),
    });
    await loadAll();
    onChanged();
  };

  const handleCheckLinks = async () => {
    setCheckingLinks(true);
    setLinkCheckMsg(null);
    try {
      const results = await adminProxyFetch<
        Array<{ id: string; url: string; result: string; httpStatus: number | null }>
      >('sources/check', { method: 'POST', body: JSON.stringify({ limit: 10 }) });
      const okCount = results.filter((r) => r.result === 'OK').length;
      setLinkCheckMsg(`Checked ${results.length} official portals: ${okCount} healthy.`);
      await loadAll();
      onChanged();
    } catch (err) {
      setLinkCheckMsg(err instanceof Error ? err.message : 'Health check failed');
    } finally {
      setCheckingLinks(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Correction Reports Inbox */}
      <section className="rounded-2xl border border-hairline bg-card p-6">
        <h2 className="text-base font-bold text-ink">User Correction Reports Inbox</h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Public reports submitted via /contact. Jump directly to an exam or resolve after review.
        </p>

        {reports.length === 0 ? (
          <p className="mt-4 text-xs text-ink-muted">No correction reports recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-hairline">
            {reports.map((r) => (
              <li key={r.id} className="space-y-2 py-4 text-xs first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    {r.opportunityTitle ?? 'General site report'}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      r.status === 'OPEN'
                        ? 'bg-rose-50 text-rose-900'
                        : r.status === 'RESOLVED'
                          ? 'bg-emerald-50 text-emerald-900'
                          : 'bg-subtle text-ink-secondary'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="text-ink-secondary">{r.reportText}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {r.opportunityId ? (
                    <button
                      type="button"
                      onClick={() => onJumpToExam(r.opportunityId!)}
                      className="rounded-lg border border-control bg-subtle px-2.5 py-1 font-semibold text-ink hover:bg-[#FDECE4]"
                    >
                      Edit Linked Exam &rarr;
                    </button>
                  ) : null}
                  {r.status !== 'RESOLVED' ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateReport(r.id, 'RESOLVED', 'Verified and addressed via console')
                      }
                      className="rounded-lg bg-[#0f766e] px-2.5 py-1 font-semibold text-white hover:bg-[#115e59]"
                    >
                      Mark Resolved
                    </button>
                  ) : null}
                  {r.status === 'OPEN' ? (
                    <button
                      type="button"
                      onClick={() => handleUpdateReport(r.id, 'IN_REVIEW')}
                      className="rounded-lg border border-control px-2.5 py-1 text-ink-secondary hover:text-ink"
                    >
                      In Review
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 2. Official Source Link Health Checker */}
      <section className="rounded-2xl border border-hairline bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink">Official Source Link Health</h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Verifies government/authority portal responsiveness directly from backend (SSRF-safe).
            </p>
          </div>
          <button
            type="button"
            disabled={checkingLinks}
            onClick={handleCheckLinks}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-ember px-4 text-xs font-semibold text-ink hover:bg-ember-hover disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${checkingLinks ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{checkingLinks ? 'Checking Portals...' : 'Check Next 10 Portals'}</span>
          </button>
        </div>

        {linkCheckMsg ? (
          <p className="mt-3 rounded-lg bg-[#FDECE4] px-3 py-2 text-xs font-medium text-ink">
            {linkCheckMsg}
          </p>
        ) : null}

        <div className="mt-4 max-h-80 overflow-auto rounded-xl border border-hairline">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 border-b border-hairline bg-subtle text-[11px] text-ink-muted">
              <tr>
                <th className="px-3 py-2">Authority &amp; Endpoint</th>
                <th className="px-3 py-2">Last Checked</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="px-3 py-2">
                    <p className="font-semibold text-ink">{s.authorityName}</p>
                    <p className="truncate text-[11px] text-ink-muted">{s.url}</p>
                  </td>
                  <td className="tabular-nums px-3 py-2 text-ink-secondary">
                    {s.lastCheckedAt ? s.lastCheckedAt.slice(0, 10) : 'Never'}
                  </td>
                  <td className="px-3 py-2">
                    {s.lastRun ? (
                      s.lastRun.result === 'OK' ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{s.lastRun.detailsSafe}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{s.lastRun.detailsSafe || s.lastRun.result}</span>
                        </span>
                      )
                    ) : (
                      <span className="text-ink-muted">Unchecked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Audit Log */}
      <section className="rounded-2xl border border-hairline bg-card p-6">
        <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
          <Activity className="h-4 w-4 text-ember" aria-hidden="true" />
          <span>Recent Admin Audit Log</span>
        </h2>
        <ul className="mt-3 divide-y divide-hairline text-xs">
          {auditLogs.slice(0, 20).map((log) => (
            <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <span className="font-semibold text-ink">{log.action}</span>{' '}
                <span className="text-ink-muted">
                  ({log.entityType}: {log.entityId})
                </span>
              </div>
              <span className="tabular-nums text-ink-muted">
                {log.actorEmail} &middot; {log.createdAt.slice(0, 16).replace('T', ' ')}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
