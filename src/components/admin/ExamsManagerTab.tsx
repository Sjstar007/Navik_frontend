'use client';

import type { MouseEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Copy, Edit3, Layers, Plus, Search, Trash2, X } from 'lucide-react';
import { ClientPagination } from '@/components/common/ClientPagination';
import { formatIstDate } from '@/lib/formatters';
import {
  adminProxyFetch,
  type AdminAuthorityOption,
  type AdminOpportunityListItem,
} from './admin-types';
import { BulkEditModal } from './BulkEditModal';
import { ExamEditorModal } from './ExamEditorModal';

interface ExamsManagerTabProps {
  authorities: AdminAuthorityOption[];
  initialEditId?: string | null;
  initialStatus?: 'NEEDS_REVIEW' | 'PUBLISHED' | 'DRAFT' | 'ARCHIVED' | 'ALL';
  createSignal?: number;
  onChanged: () => void;
}

type DeleteTarget =
  { kind: 'single'; item: AdminOpportunityListItem } | { kind: 'bulk'; ids: string[] } | null;

export function ExamsManagerTab({
  authorities,
  initialEditId = null,
  initialStatus = 'NEEDS_REVIEW',
  createSignal = 0,
  onChanged,
}: ExamsManagerTabProps) {
  const [items, setItems] = useState<AdminOpportunityListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [pubStatus, setPubStatus] = useState<string>(initialStatus);
  const [lifecycleFilter, setLifecycleFilter] = useState<string>('');
  const [missingFeeOnly, setMissingFeeOnly] = useState(false);
  const [expiredOnly, setExpiredOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editorTargetId, setEditorTargetId] = useState<string | null | undefined>(
    initialEditId ?? undefined,
  );
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const requestSeqRef = useRef(0);
  const tableTopRef = useRef<HTMLDivElement | null>(null);
  const lastClickedIdRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(q);
    }, 220);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    setPubStatus(initialStatus);
    setPage(1);
    setSelectedIds([]);
    lastClickedIdRef.current = null;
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
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (debouncedQ.trim()) sp.set('q', debouncedQ.trim());
      if (pubStatus !== 'ALL') sp.set('publicationStatus', pubStatus);
      if (lifecycleFilter) sp.set('lifecycleStatus', lifecycleFilter);
      if (missingFeeOnly) sp.set('missingFee', 'true');
      if (expiredOnly) sp.set('expiredOnly', 'true');
      sp.set('page', String(page));
      sp.set('pageSize', String(pageSize));

      const data = await adminProxyFetch<{
        items: AdminOpportunityListItem[];
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
      }>(`opportunities?${sp.toString()}`);

      if (reqId !== requestSeqRef.current) return;

      const computedTotalPages = Math.max(1, data.totalPages || Math.ceil(data.total / pageSize));
      if (page > computedTotalPages && data.total > 0) {
        setPage(computedTotalPages);
        return;
      }

      setItems(data.items);
      setTotal(data.total);
      setTotalPages(computedTotalPages);
    } catch (err) {
      if (reqId !== requestSeqRef.current) return;
      setBannerMsg(err instanceof Error ? err.message : 'Unable to load exams');
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [debouncedQ, expiredOnly, lifecycleFilter, missingFeeOnly, page, pageSize, pubStatus]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleBulkPublish = async () => {
    if (selectedIds.length === 0) return;
    setBannerMsg(null);
    setBusyAction(true);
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
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBannerMsg(null);
    setBusyAction(true);
    try {
      if (deleteTarget.kind === 'single') {
        const res = await adminProxyFetch<{ deleted: boolean; id: string; title: string }>(
          `opportunities/${deleteTarget.item.id}`,
          { method: 'DELETE' },
        );
        setSelectedIds((prev) => prev.filter((id) => id !== res.id));
        setBannerMsg(`Deleted "${res.title}".`);
      } else {
        const res = await adminProxyFetch<{ deletedCount: number; deletedIds: string[] }>(
          'opportunities/bulk-delete',
          { method: 'POST', body: JSON.stringify({ ids: deleteTarget.ids }) },
        );
        const removed = new Set(res.deletedIds);
        setSelectedIds((prev) => prev.filter((id) => !removed.has(id)));
        setBannerMsg(`Permanently deleted ${res.deletedCount} item(s).`);
      }
      setDeleteTarget(null);
      await loadList();
      onChanged();
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setBusyAction(false);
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

  const handleRowSelectClick = (id: string, e?: MouseEvent<HTMLInputElement>) => {
    const isCurrentlySelected = selectedIds.includes(id);
    const shouldSelect = !isCurrentlySelected;

    if (e?.shiftKey && lastClickedIdRef.current) {
      const anchorIdx = items.findIndex((item) => item.id === lastClickedIdRef.current);
      const targetIdx = items.findIndex((item) => item.id === id);
      if (anchorIdx !== -1 && targetIdx !== -1) {
        const [start, end] =
          anchorIdx < targetIdx ? [anchorIdx, targetIdx] : [targetIdx, anchorIdx];
        const rangeIds = items.slice(start, end + 1).map((item) => item.id);
        setSelectedIds((prev) => {
          if (shouldSelect) {
            return Array.from(new Set([...prev, ...rangeIds]));
          }
          const removeSet = new Set(rangeIds);
          return prev.filter((item) => !removeSet.has(item));
        });
        lastClickedIdRef.current = id;
        return;
      }
    }

    lastClickedIdRef.current = id;
    setSelectedIds((prev) =>
      isCurrentlySelected ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const allOnPageSelected =
    items.length > 0 && items.every((item) => selectedIds.includes(item.id));

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      const onPage = new Set(items.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !onPage.has(id)));
      return;
    }
    setSelectedIds((prev) => Array.from(new Set([...prev, ...items.map((item) => item.id)])));
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    tableTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const selectedItemsOnPage = items.filter((item) => selectedIds.includes(item.id));

  return (
    <div ref={tableTopRef} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['NEEDS_REVIEW', 'PUBLISHED', 'DRAFT', 'ARCHIVED', 'ALL'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setPubStatus(status);
                setPage(1);
                setSelectedIds([]);
                lastClickedIdRef.current = null;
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

          <select
            aria-label="Filter by lifecycle status"
            value={lifecycleFilter}
            onChange={(e) => {
              setLifecycleFilter(e.target.value);
              setPage(1);
            }}
            className="ml-2 min-h-9 rounded-lg border border-control bg-subtle px-2.5 text-xs text-ink"
          >
            <option value="">All Lifecycle Statuses</option>
            <option value="APPLICATION_OPEN">APPLICATION_OPEN</option>
            <option value="NOTIFIED">NOTIFIED</option>
            <option value="APPLICATION_CLOSED">APPLICATION_CLOSED</option>
            <option value="ADMIT_CARD_OUT">ADMIT_CARD_OUT</option>
            <option value="ANSWER_KEY_OUT">ANSWER_KEY_OUT</option>
            <option value="RESULT_DECLARED">RESULT_DECLARED</option>
            <option value="POSTPONED">POSTPONED</option>
            <option value="EXPIRED">EXPIRED</option>
            <option value="TENTATIVE">TENTATIVE</option>
            <option value="EXPECTED">EXPECTED</option>
          </select>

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

          <label className="ml-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-secondary">
            <input
              type="checkbox"
              checked={expiredOnly}
              onChange={(e) => {
                setExpiredOnly(e.target.checked);
                setPage(1);
              }}
              className="rounded border-control"
            />
            <span>Overdue Close Date</span>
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

      {/* Multi-Select Bulk Action Toolbar */}
      {selectedIds.length > 0 ? (
        <div
          role="region"
          aria-label="Bulk selection actions"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ember/40 bg-[#FDECE4]/70 px-4 py-3 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums rounded-full bg-card px-2.5 py-1 font-bold text-ink ring-1 ring-black/8">
              {selectedIds.length} selected
            </span>
            <span className="hidden text-ink-secondary sm:inline">
              Tip: hold <kbd className="rounded border border-control bg-card px-1">Shift</kbd> and
              click checkboxes to select a range.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction}
              onClick={() => setShowBulkEdit(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-control bg-card px-3 font-semibold text-ink hover:bg-subtle disabled:opacity-50"
            >
              <Layers className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
              <span>Bulk Edit ({selectedIds.length})</span>
            </button>

            <button
              type="button"
              disabled={busyAction}
              onClick={handleBulkPublish}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0f766e] px-3 font-semibold text-white hover:bg-[#115e59] disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Publish Selected ({selectedIds.length})</span>
            </button>

            <button
              type="button"
              disabled={busyAction}
              onClick={() => setDeleteTarget({ kind: 'bulk', ids: [...selectedIds] })}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>

            <button
              type="button"
              disabled={busyAction}
              onClick={() => {
                setSelectedIds([]);
                lastClickedIdRef.current = null;
              }}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 font-medium text-ink-secondary hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      ) : null}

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
              <th className="w-8 px-3 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all exams on this page"
                  checked={allOnPageSelected}
                  onChange={toggleSelectAllOnPage}
                />
              </th>
              <th className="px-3 py-3">Exam &amp; Authority</th>
              <th className="px-3 py-3">State / Type</th>
              <th className="px-3 py-3">Fee Summary</th>
              <th className="px-3 py-3">Lifecycle</th>
              <th className="px-3 py-3">Close Date</th>
              <th className="px-3 py-3">PYQs</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-ink-muted">
                  Loading records...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-ink-muted">
                  No exams match these filters.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                const closeDateLabel = formatIstDate(item.applicationCloseAt);
                const isOverdue = Boolean(
                  item.applicationCloseAt &&
                  new Date(item.applicationCloseAt).getTime() < Date.now() &&
                  ![
                    'APPLICATION_CLOSED',
                    'EXPIRED',
                    'CANCELLED',
                    'RESULT_DECLARED',
                    'REVISED_RESULT',
                  ].includes(item.lifecycleStatus),
                );
                return (
                  <tr
                    key={item.id}
                    className={isSelected ? 'bg-[#FDECE4]/35' : 'hover:bg-subtle/60'}
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.title}`}
                        checked={isSelected}
                        onClick={(e) => handleRowSelectClick(item.id, e)}
                        onChange={() => {}}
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
                    <td className="px-3 py-3">
                      <span className="inline-flex rounded bg-raised px-2 py-0.5 text-[10px] font-semibold text-ink">
                        {item.lifecycleStatus}
                      </span>
                    </td>
                    <td className="tabular-nums px-3 py-3 text-ink-secondary">
                      <span className={isOverdue ? 'font-semibold text-rose-700' : undefined}>
                        {closeDateLabel ?? 'Not stated'}
                      </span>
                      {isOverdue ? (
                        <span className="mt-0.5 block text-[10px] font-semibold text-rose-700">
                          Overdue
                        </span>
                      ) : null}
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
                        <button
                          type="button"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => setDeleteTarget({ kind: 'single', item })}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] font-medium text-rose-800 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ClientPagination
        page={page}
        totalPages={totalPages}
        totalItems={total}
        pageSize={pageSize}
        itemLabel="exams"
        loading={loading}
        pageSizeOptions={[20, 50, 100]}
        onPageChange={handlePageChange}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
      />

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

      {showBulkEdit && selectedIds.length > 0 ? (
        <BulkEditModal
          selectedIds={selectedIds}
          selectedItems={selectedItemsOnPage}
          authorities={authorities}
          onClose={() => setShowBulkEdit(false)}
          onSaved={(msg) => {
            setShowBulkEdit(false);
            setBannerMsg(msg);
            setSelectedIds([]);
            void loadList();
            onChanged();
          }}
        />
      ) : null}

      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-hairline bg-card p-6 shadow-2xl">
            <h2 id="confirm-delete-heading" className="text-base font-bold text-ink">
              {deleteTarget.kind === 'single'
                ? 'Delete Exam Record?'
                : `Delete ${deleteTarget.ids.length} Selected Exam(s)?`}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {deleteTarget.kind === 'single' ? (
                <>
                  This will permanently remove{' '}
                  <strong className="text-ink">&ldquo;{deleteTarget.item.title}&rdquo;</strong> and
                  its linked timeline events, version history, and PYQs.
                </>
              ) : (
                <>
                  This will permanently delete{' '}
                  <strong className="text-ink">{deleteTarget.ids.length} selected records</strong>{' '}
                  along with their linked timeline events, version history, and PYQs.
                </>
              )}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setDeleteTarget(null)}
                className="min-h-9 rounded-xl border border-control bg-subtle px-4 font-semibold text-ink hover:bg-card"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleConfirmDelete}
                className="min-h-9 rounded-xl bg-rose-700 px-4 font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
              >
                {busyAction ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
