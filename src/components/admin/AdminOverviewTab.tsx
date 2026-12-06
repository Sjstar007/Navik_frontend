'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Megaphone,
  RefreshCw,
} from 'lucide-react';
import {
  adminProxyFetch,
  type AdminCorrectionReportItem,
  type AdminOpportunityListItem,
  type AdminOverviewStats,
} from './admin-types';

interface OverviewAuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorEmail: string;
  createdAt: string;
}

interface AdminOverviewTabProps {
  stats: AdminOverviewStats | null;
  onNavigate: (section: 'exams' | 'queue' | 'import' | 'campaigns' | 'reports' | 'health') => void;
  onEditExam: (id: string) => void;
  onOpenNewExam: () => void;
}

export function AdminOverviewTab({
  stats,
  onNavigate,
  onEditExam,
  onOpenNewExam,
}: AdminOverviewTabProps) {
  const [queuePreview, setQueuePreview] = useState<AdminOpportunityListItem[]>([]);
  const [openReports, setOpenReports] = useState<AdminCorrectionReportItem[]>([]);
  const [recentLogs, setRecentLogs] = useState<OverviewAuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadWorkspace = async () => {
      try {
        const [queueRes, repRes, logRes] = await Promise.all([
          adminProxyFetch<{ items: AdminOpportunityListItem[] }>(
            'opportunities?publicationStatus=NEEDS_REVIEW&page=1&pageSize=6',
          ),
          adminProxyFetch<AdminCorrectionReportItem[]>('correction-reports'),
          adminProxyFetch<OverviewAuditLog[]>('audit-logs'),
        ]);
        if (!active) return;
        setQueuePreview(queueRes.items);
        setOpenReports(
          repRes.filter((r) => r.status === 'OPEN' || r.status === 'IN_REVIEW').slice(0, 4),
        );
        setRecentLogs(logRes.slice(0, 5));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadWorkspace();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Primary 4 KPI Cards (Pass 1/2/5/6 Unslop: clean hierarchy, tabular-nums, direct actions) */}
      <section
        aria-label="Key operational metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Published Exams</span>
            <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-ink">
            {stats?.publishedCount ?? '—'}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
            <span className="text-ink-secondary">{stats?.authoritiesCount ?? 0} authorities</span>
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
            >
              <span>Manage</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-ember/35 bg-card p-5 shadow-[0_8px_24px_rgba(232,98,44,0.06)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-secondary">Pending Review Queue</span>
            <ClipboardList className="h-4 w-4 text-ember" aria-hidden="true" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-ink">
            {stats?.needsReviewCount ?? '—'}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
            <span className="text-ink-secondary">{stats?.draftCount ?? 0} drafts waiting</span>
            <button
              type="button"
              onClick={() => onNavigate('queue')}
              className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
            >
              <span>Open Queue</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Linked PYQ Papers</span>
            <FileText className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-ink">
            {stats?.totalPapersCount ?? '—'}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
            <span className="text-ink-secondary">Official PDF booklets</span>
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
            >
              <span>Attach PYQs</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Active Campaigns</span>
            <Megaphone className="h-4 w-4 text-ember" aria-hidden="true" />
          </div>
          <p className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-ink">
            {stats?.activeCampaignsCount ?? '—'}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
            <span className="text-ink-secondary">{stats?.openReportsCount ?? 0} open reports</span>
            <button
              type="button"
              onClick={() => onNavigate('campaigns')}
              className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
            >
              <span>Campaigns</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Workflows Toolbar */}
      <section
        aria-label="Quick workflow actions"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-card px-5 py-4"
      >
        <div>
          <h2 className="text-sm font-bold text-ink">Quick Workflows</h2>
          <p className="text-xs text-ink-muted">Jump straight into daily editorial tasks</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenNewExam}
            className="inline-flex min-h-9 items-center rounded-xl bg-ember px-3.5 text-xs font-semibold text-ink hover:bg-ember-hover"
          >
            + Create Exam
          </button>
          <button
            type="button"
            onClick={() => onNavigate('import')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-control bg-subtle px-3.5 text-xs font-semibold text-ink hover:bg-[#FDECE4]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
            <span>Import CSV / Excel</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('health')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-control bg-subtle px-3.5 text-xs font-semibold text-ink hover:bg-card"
          >
            <RefreshCw className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            <span>Check Portal Links</span>
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-hairline bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Two-Column Actionable Workspace Panels */}
      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        {/* Left: Next Items in Review Queue */}
        <section className="rounded-2xl border border-hairline bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
            <div>
              <h2 className="text-base font-bold text-ink">Needs Review Spotlight</h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Latest unverified notices awaiting fee, dates, or PYQ verification.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('queue')}
              className="text-xs font-semibold text-ember-text hover:underline"
            >
              View all ({stats?.needsReviewCount ?? 0}) &rarr;
            </button>
          </div>

          {loading ? (
            <p className="py-6 text-xs text-ink-muted">Loading queue spotlight...</p>
          ) : queuePreview.length === 0 ? (
            <p className="py-6 text-xs text-ink-secondary">
              Review Queue is clear. All exams are verified or published.
            </p>
          ) : (
            <ul className="divide-y divide-hairline">
              {queuePreview.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 truncate text-ink-secondary">
                      {item.authorityName} &middot; {item.region} &middot;{' '}
                      <span className={item.feeSummary ? 'text-teal-800' : 'text-amber-800'}>
                        {item.feeSummary ? `Fee: ${item.feeSummary}` : 'Fee not stated'}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditExam(item.id)}
                    className="shrink-0 rounded-lg border border-control bg-subtle px-3 py-1.5 font-semibold text-ink hover:border-ember/50 hover:bg-[#FDECE4]"
                  >
                    Review
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right: Open Reports + Recent Audit Stream */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-hairline bg-card p-5">
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
              <h2 className="text-sm font-bold text-ink">Open User Reports</h2>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-semibold text-ember-text hover:underline"
              >
                Open Inbox &rarr;
              </button>
            </div>
            {openReports.length === 0 ? (
              <p className="pt-4 text-xs text-ink-muted">No open correction reports.</p>
            ) : (
              <ul className="divide-y divide-hairline pt-2 text-xs">
                {openReports.map((rep) => (
                  <li key={rep.id} className="py-2.5 last:pb-0">
                    <p className="font-semibold text-ink">
                      {rep.opportunityTitle ?? 'General Inquiry'}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-ink-secondary">{rep.reportText}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-hairline bg-card p-5">
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
              <h2 className="text-sm font-bold text-ink">Recent Console Activity</h2>
              <button
                type="button"
                onClick={() => onNavigate('health')}
                className="text-xs font-semibold text-ink-secondary hover:text-ink hover:underline"
              >
                Full log
              </button>
            </div>
            <ul className="divide-y divide-hairline pt-2 text-[11px]">
              {recentLogs.map((log) => (
                <li key={log.id} className="flex items-center justify-between gap-2 py-2 last:pb-0">
                  <span className="truncate font-medium text-ink">{log.action}</span>
                  <span className="tabular-nums shrink-0 text-ink-muted">
                    {log.createdAt.slice(11, 16)} UTC
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
