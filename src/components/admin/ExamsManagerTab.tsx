'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Copy, Edit3, Plus, Search } from 'lucide-react';
import {
  adminProxyFetch,
  type AdminAuthorityOption,
  type AdminOpportunityListItem,
} from './admin-types';
import { ExamEditorModal } from './ExamEditorModal';

interface ExamsManagerTabProps {
  authorities: AdminAuthorityOption[];
  initialEditId?: string | null;
  initialStatus?: 'NEEDS_REVIEW' | 'PUBLISHED' | 'DRAFT' | 'ALL';
  createSignal?: number;
  onChanged: () => void;
}

export function ExamsManagerTab({
  authorities,
  initialEditId = null,
  initialStatus = 'NEEDS_REVIEW',
  createSignal = 0,
  onChanged,
}: ExamsManagerTabProps) {
  const [items, setItems] = useState<AdminOpportunityListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [pubStatus, setPubStatus] = useState<string>(initialStatus);
  const [missingFeeOnly, setMissingFeeOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editorTargetId, setEditorTargetId] = useState<string | null | undefined>(
    initialEditId ?? undefined,
  );
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  useEffect(() => {
    setPubStatus(initialStatus);
    setPage(1);
    setSelectedIds([]);
  }, [initialStatus]);

  useEffect(() => {
    if (createSignal > 0) {
      setEditorTargetId(null);
    }
  }, [createSignal]);

  useEffect(() => {
    if (initialEditId) {
      setEditorTargetId(initialEditId);
    }
  }, [initialEditId]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set('q', q.trim());
      if (pubStatus !== 'ALL') sp.set('publicationStatus', pubStatus);
      if (missingFeeOnly) sp.set('missingFee', 'true');
      sp.set('page', String(page));
      sp.set('pageSize', '20');

      const data = await adminProxyFetch<{
        items: AdminOpportunityListItem[];
        total: number;
      }>(`opportunities?${sp.toString()}`);
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Unable to load exams');
    } finally {
      setLoading(false);
    }
  }, [missingFeeOnly, page, pubStatus, q]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleBulkPublish = async () => {
    if (selectedIds.length === 0) return;
    setBannerMsg(null);
    try {
      const res = await adminProxyFetch<{ publishedCount: number; skippedIds: unknown[] }>(
        'opportunities/bulk-publish',
        { method: 'POST', body: JSON.stringify({ ids: selectedIds }) },
      );
      setBannerMsg(`Published ${res.publishedCount} item(s). Skipped: ${res.skippedIds.length}.`);
      setSelectedIds([]);
      await loadList();
      onChanged();
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Bulk publish failed');
    }
  };

  const handleClone = async (id: string) => {
    setBannerMsg(null);
    try {
      const cloned = await adminProxyFetch<{ id: string; title: string }>(
        `opportunities/${id}/clone`,
        { method: 'POST', body: JSON.stringify({}) },
      );
      setBannerMsg(`Cloned "${cloned.title}" into Review Queue.`);
      setEditorTargetId(cloned.id);
      await loadList();
      onChanged();
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Clone failed');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['NEEDS_REVIEW', 'PUBLISHED', 'DRAFT', 'ALL'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setPubStatus(status);
                setPage(1);
                setSelectedIds([]);
              }}
              className={`min-h-9 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                pubStatus === status
                  ? 'border-ember bg-[#FDECE4] text-ink'
                  : 'border-hairline bg-subtle text-ink-secondary hover:text-ink'
              }`}
            >
              {status === 'NEEDS_REVIEW' ? 'Review Queue' : status}
            </button>
          ))}

          <label className="ml-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-secondary">
            <input
              type="checkbox"
              checked={missingFeeOnly}
              onChange={(e) => {
                setMissingFeeOnly(e.target.checked);
                setPage(1);
              }}
              className="rounded border-control"
            />
            <span>Missing Fee Only</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, notice, authority..."
              className="min-h-9 rounded-lg border border-control bg-subtle pr-3 pl-8 text-xs text-ink"
            />
          </div>

          {selectedIds.length > 0 ? (
            <button
              type="button"
              onClick={handleBulkPublish}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0f766e] px-3 text-xs font-semibold text-white hover:bg-[#115e59]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish Selected ({selectedIds.length})</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setEditorTargetId(null)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-ember px-3.5 text-xs font-semibold text-ink hover:bg-ember-hover"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Exam</span>
          </button>
        </div>
      </div>

      {bannerMsg ? (
        <div
          role="status"
          className="rounded-xl border border-ember/30 bg-[#FDECE4] px-4 py-2.5 text-xs font-medium text-ink"
        >
          {bannerMsg}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-hairline bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-hairline bg-subtle text-[11px] uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="w-8 px-3 py-3">Sel</th>
              <th className="px-3 py-3">Exam &amp; Authority</th>
              <th className="px-3 py-3">State / Type</th>
              <th className="px-3 py-3">Fee Summary</th>
              <th className="px-3 py-3">PYQs</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-ink-muted">
                  Loading records...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-ink-muted">
                  No exams match these filters.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-subtle/60">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.title}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                    />
                  </td>
                  <td className="max-w-xs px-3 py-3">
                    <p className="font-semibold text-ink">{item.title}</p>
                    <p className="text-[11px] text-ink-secondary">{item.authorityName}</p>
                  </td>
                  <td className="px-3 py-3 text-ink-secondary">
                    <span className="block">{item.region}</span>
                    <span className="text-[10px] text-ink-muted">{item.opportunityType}</span>
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-3 text-ink-secondary">
                    {item.feeSummary || <span className="text-amber-800">Not stated</span>}
                  </td>
                  <td className="tabular-nums px-3 py-3 font-semibold text-ink">
                    {item.papersCount}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-[10px] font-semibold ${
                        item.publicationStatus === 'PUBLISHED'
                          ? 'bg-emerald-50 text-emerald-900'
                          : 'bg-amber-50 text-amber-950'
                      }`}
                    >
                      {item.publicationStatus}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditorTargetId(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-control bg-card px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-subtle"
                      >
                        <Edit3 className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        title="Clone as Next Cycle"
                        onClick={() => handleClone(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-subtle px-2.5 py-1.5 text-[11px] font-medium text-ink-secondary hover:text-ink"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Clone</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span className="tabular-nums">Total matching: {total}</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-control bg-card px-3 py-1.5 font-medium disabled:opacity-50"
          >
            Prev
          </button>
          <span className="tabular-nums py-1.5">Page {page}</span>
          <button
            type="button"
            disabled={items.length < 20}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-control bg-card px-3 py-1.5 font-medium disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {editorTargetId !== undefined ? (
        <ExamEditorModal
          opportunityId={editorTargetId}
          authorities={authorities}
          onClose={() => setEditorTargetId(undefined)}
          onSaved={() => {
            void loadList();
            onChanged();
          }}
        />
      ) : null}
    </div>
  );
}
