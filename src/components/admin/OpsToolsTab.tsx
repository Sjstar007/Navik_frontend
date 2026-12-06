'use client';

import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { ClientPagination } from '@/components/common/ClientPagination';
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

interface PaginatedPayload<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function OpsToolsTab({
  onJumpToExam,
  onChanged,
}: {
  onJumpToExam: (opportunityId: string) => void;
  onChanged: () => void;
}) {
  const [reports, setReports] = useState<PaginatedPayload<AdminCorrectionReportItem>>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 1,
  });
  const [reportsPage, setReportsPage] = useState(1);

  const [sources, setSources] = useState<PaginatedPayload<AdminSourceEndpointItem>>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 15,
    totalPages: 1,
  });
  const [sourcesPage, setSourcesPage] = useState(1);

  const [auditLogs, setAuditLogs] = useState<PaginatedPayload<AuditLogEntry>>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 15,
    totalPages: 1,
  });
  const [logsPage, setLogsPage] = useState(1);

  const [checkingLinks, setCheckingLinks] = useState(false);
  const [linkCheckMsg, setLinkCheckMsg] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    const res = await adminProxyFetch<PaginatedPayload<AdminCorrectionReportItem>>(
      `correction-reports?page=${reportsPage}&pageSize=10`,
    );
    setReports(res);
  }, [reportsPage]);

  const loadSources = useCallback(async () => {
    const res = await adminProxyFetch<PaginatedPayload<AdminSourceEndpointItem>>(
      `sources?page=${sourcesPage}&pageSize=15`,
    );
    setSources(res);
  }, [sourcesPage]);

  const loadLogs = useCallback(async () => {
    const res = await adminProxyFetch<PaginatedPayload<AuditLogEntry>>(
      `audit-logs?page=${logsPage}&pageSize=15`,
    );
    setAuditLogs(res);
  }, [logsPage]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  useEffect(() => {
    void loadSources();
  }, [loadSources]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleUpdateReport = async (
    id: string,
    status: AdminCorrectionReportItem['status'],
    note?: string,
  ) => {
    await adminProxyFetch(`correction-reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNote: note || null }),
    });
    await Promise.all([loadReports(), loadLogs()]);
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
      await Promise.all([loadSources(), loadLogs()]);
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
      <section className="space-y-4 rounded-2xl border border-hairline bg-card p-6">
        <div>
          <h2 className="text-base font-bold text-ink">User Correction Reports Inbox</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Public reports submitted via /contact. Jump directly to an exam or resolve after review.
          </p>
        </div>

        {reports.items.length === 0 ? (
          <p className="text-xs text-ink-muted">No correction reports recorded yet.</p>
        ) : (
          <ul className="divide-y divide-hairline">
            {reports.items.map((r) => (
              <li key={r.id} className="space-y-2 py-4 text-xs first:pt-1 last:pb-0">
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

        <ClientPagination
          page={reportsPage}
          totalPages={reports.totalPages}
          totalItems={reports.total}
          pageSize={reports.pageSize}
          itemLabel="reports"
          onPageChange={setReportsPage}
        />
      </section>

      {/* 2. Official Source Link Health Checker */}
      <section className="space-y-4 rounded-2xl border border-hairline bg-card p-6">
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
          <p className="rounded-lg bg-[#FDECE4] px-3 py-2 text-xs font-medium text-ink">
            {linkCheckMsg}
          </p>
        ) : null}

        <div className="overflow-x-auto rounded-xl border border-hairline">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-subtle text-[11px] text-ink-muted">
              <tr>
                <th className="px-3 py-2">Authority &amp; Endpoint</th>
                <th className="px-3 py-2">Last Checked</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {sources.items.map((s) => (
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

        <ClientPagination
          page={sourcesPage}
          totalPages={sources.totalPages}
          totalItems={sources.total}
          pageSize={sources.pageSize}
          itemLabel="portals"
          onPageChange={setSourcesPage}
        />
      </section>

      {/* 3. Audit Log */}
      <section className="space-y-4 rounded-2xl border border-hairline bg-card p-6">
        <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
          <Activity className="h-4 w-4 text-ember" aria-hidden="true" />
          <span>Recent Admin Audit Log</span>
        </h2>
        <ul className="divide-y divide-hairline text-xs">
          {auditLogs.items.map((log) => (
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

        <ClientPagination
          page={logsPage}
          totalPages={auditLogs.totalPages}
          totalItems={auditLogs.total}
          pageSize={auditLogs.pageSize}
          itemLabel="log entries"
          onPageChange={setLogsPage}
        />
      </section>
    </div>
  );
}
