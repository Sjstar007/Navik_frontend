'use client';

import { useState } from 'react';
import { CheckSquare, Loader2, X } from 'lucide-react';
import {
  adminProxyFetch,
  type AdminAuthorityOption,
  type AdminOpportunityListItem,
} from './admin-types';

type BulkFieldKey =
  | 'publicationStatus'
  | 'lifecycleStatus'
  | 'confidenceStatus'
  | 'authorityId'
  | 'category'
  | 'region'
  | 'opportunityType'
  | 'feeSummary'
  | 'qualification'
  | 'eligibilitySummary'
  | 'vacancySummary'
  | 'ageSummary'
  | 'noticeYear'
  | 'applicationOpenAt'
  | 'applicationCloseAt'
  | 'officialSourceUrl'
  | 'officialActionUrl';

interface BulkEditModalProps {
  selectedItems: AdminOpportunityListItem[];
  selectedIds: string[];
  authorities: AdminAuthorityOption[];
  onClose: () => void;
  onSaved: (summaryMsg: string) => void;
}

const PUBLICATION_OPTIONS = ['NEEDS_REVIEW', 'PUBLISHED', 'DRAFT', 'ARCHIVED'];
const LIFECYCLE_OPTIONS = [
  'NOTIFIED',
  'APPLICATION_OPEN',
  'APPLICATION_CLOSED',
  'ADMIT_CARD_OUT',
  'ANSWER_KEY_OUT',
  'RESULT_DECLARED',
  'REVISED_RESULT',
  'POSTPONED',
  'CANCELLED',
  'TENTATIVE',
  'EXPECTED',
  'EXPIRED',
];
const CONFIDENCE_OPTIONS = ['VERIFIED', 'PARTIALLY_VERIFIED', 'TENTATIVE', 'NEEDS_REVIEW'];
const TYPE_OPTIONS = [
  'EXAM',
  'JOB',
  'ADMIT_CARD',
  'ANSWER_KEY',
  'RESULT',
  'ADMISSION',
  'SCHOLARSHIP',
  'SCHEME',
  'COURSE',
];

export function BulkEditModal({
  selectedItems,
  selectedIds,
  authorities,
  onClose,
  onSaved,
}: BulkEditModalProps) {
  const [enabled, setEnabled] = useState<Partial<Record<BulkFieldKey, boolean>>>({});
  const [values, setValues] = useState<Record<BulkFieldKey, string>>({
    publicationStatus: 'PUBLISHED',
    lifecycleStatus: 'APPLICATION_OPEN',
    confidenceStatus: 'VERIFIED',
    authorityId: authorities[0]?.id ?? '',
    category: 'exams',
    region: 'All India',
    opportunityType: 'EXAM',
    feeSummary: '',
    qualification: '',
    eligibilitySummary: '',
    vacancySummary: '',
    ageSummary: '',
    noticeYear: String(new Date().getFullYear()),
    applicationOpenAt: '',
    applicationCloseAt: '',
    officialSourceUrl: '',
    officialActionUrl: '',
  });
  const [changeReason, setChangeReason] = useState('Bulk editorial update from Review Queue');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleField = (key: BulkFieldKey) => {
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setFieldValue = (key: BulkFieldKey, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const activeFieldKeys = (Object.keys(enabled) as BulkFieldKey[]).filter((k) => enabled[k]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeFieldKeys.length === 0) {
      setError('Check at least one field box to overwrite.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const fields: Record<string, unknown> = {};
      for (const key of activeFieldKeys) {
        const raw = values[key].trim();
        if (key === 'noticeYear') {
          fields[key] = raw ? Number(raw) : null;
        } else if (
          key === 'feeSummary' ||
          key === 'qualification' ||
          key === 'eligibilitySummary' ||
          key === 'vacancySummary' ||
          key === 'ageSummary' ||
          key === 'officialActionUrl' ||
          key === 'applicationOpenAt' ||
          key === 'applicationCloseAt'
        ) {
          fields[key] = raw || null;
        } else {
          fields[key] = raw;
        }
      }

      const res = await adminProxyFetch<{
        updatedCount: number;
        updatedIds: string[];
        skipped: Array<{ id: string; title: string; reason: string }>;
      }>('opportunities/bulk-update', {
        method: 'POST',
        body: JSON.stringify({
          ids: selectedIds,
          fields,
          changeReason: changeReason.trim() || undefined,
        }),
      });

      const skipText =
        res.skipped.length > 0
          ? ` Skipped ${res.skipped.length} item(s): ${res.skipped.map((s) => `${s.title} (${s.reason})`).join('; ')}.`
          : '';
      onSaved(`Bulk updated ${res.updatedCount} exam(s).${skipText}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk update failed');
    } finally {
      setSaving(false);
    }
  };

  const previewNames = selectedItems
    .slice(0, 3)
    .map((item) => item.title)
    .join(', ');
  const extraCount = Math.max(0, selectedIds.length - Math.min(3, selectedItems.length));

  const renderFieldRow = (
    key: BulkFieldKey,
    label: string,
    control: React.ReactNode,
    colSpan = false,
  ) => {
    const isOn = Boolean(enabled[key]);
    return (
      <div
        key={key}
        className={`rounded-xl border p-3 transition-colors ${
          isOn ? 'border-ember/50 bg-[#FDECE4]/40' : 'border-hairline bg-subtle/50'
        } ${colSpan ? 'sm:col-span-2' : ''}`}
      >
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
          <input
            type="checkbox"
            checked={isOn}
            onChange={() => toggleField(key)}
            className="rounded border-control"
          />
          <span>Update {label}</span>
        </label>
        <div className={`mt-2 ${isOn ? '' : 'pointer-events-none opacity-50'}`}>{control}</div>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-edit-modal-heading"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-8"
    >
      <div className="w-full max-w-4xl rounded-2xl border border-hairline bg-card shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-4">
          <div>
            <h2
              id="bulk-edit-modal-heading"
              className="inline-flex items-center gap-2 text-lg font-bold text-ink"
            >
              <CheckSquare className="h-5 w-5 text-ember" aria-hidden="true" />
              <span>Bulk Edit {selectedIds.length} Selected Exam(s)</span>
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Only checked fields will overwrite the selected records. Unchecked fields remain
              untouched.
              {previewNames ? (
                <span className="mt-0.5 block text-[11px] text-ink-muted">
                  Selected: {previewNames}
                  {extraCount > 0 ? ` + ${extraCount} more` : ''}
                </span>
              ) : null}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-control text-ink hover:bg-subtle"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs">
          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-900"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            {renderFieldRow(
              'publicationStatus',
              'Publication Status',
              <select
                aria-label="Bulk Publication Status"
                disabled={!enabled.publicationStatus}
                value={values.publicationStatus}
                onChange={(e) => setFieldValue('publicationStatus', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              >
                {PUBLICATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>,
            )}

            {renderFieldRow(
              'lifecycleStatus',
              'Lifecycle Status',
              <select
                aria-label="Bulk Lifecycle Status"
                disabled={!enabled.lifecycleStatus}
                value={values.lifecycleStatus}
                onChange={(e) => setFieldValue('lifecycleStatus', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              >
                {LIFECYCLE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>,
            )}

            {renderFieldRow(
              'confidenceStatus',
              'Verification / Confidence',
              <select
                aria-label="Bulk Verification Status"
                disabled={!enabled.confidenceStatus}
                value={values.confidenceStatus}
                onChange={(e) => setFieldValue('confidenceStatus', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              >
                {CONFIDENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>,
            )}

            {renderFieldRow(
              'opportunityType',
              'Opportunity Type',
              <select
                aria-label="Bulk Opportunity Type"
                disabled={!enabled.opportunityType}
                value={values.opportunityType}
                onChange={(e) => setFieldValue('opportunityType', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>,
            )}

            {renderFieldRow(
              'authorityId',
              'Authority',
              <select
                aria-label="Bulk Authority"
                disabled={!enabled.authorityId}
                value={values.authorityId}
                onChange={(e) => setFieldValue('authorityId', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              >
                {authorities.map((auth) => (
                  <option key={auth.id} value={auth.id}>
                    {auth.name}
                  </option>
                ))}
              </select>,
            )}

            {renderFieldRow(
              'category',
              'Category Slug',
              <input
                aria-label="Bulk Category Slug"
                disabled={!enabled.category}
                value={values.category}
                onChange={(e) => setFieldValue('category', e.target.value)}
                placeholder="e.g. ssc, banking, bihar, psc-central"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'region',
              'Region / State',
              <input
                aria-label="Bulk Region"
                disabled={!enabled.region}
                value={values.region}
                onChange={(e) => setFieldValue('region', e.target.value)}
                placeholder="e.g. Bihar, Rajasthan, All India"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'noticeYear',
              'Notice Year',
              <input
                type="number"
                aria-label="Bulk Notice Year"
                disabled={!enabled.noticeYear}
                value={values.noticeYear}
                onChange={(e) => setFieldValue('noticeYear', e.target.value)}
                placeholder="2026 (clear to remove)"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'applicationOpenAt',
              'Application Start Date',
              <input
                type="date"
                aria-label="Bulk Application Start Date"
                disabled={!enabled.applicationOpenAt}
                value={values.applicationOpenAt}
                onChange={(e) => setFieldValue('applicationOpenAt', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'applicationCloseAt',
              'Application Close Date',
              <input
                type="date"
                aria-label="Bulk Application Close Date"
                disabled={!enabled.applicationCloseAt}
                value={values.applicationCloseAt}
                onChange={(e) => setFieldValue('applicationCloseAt', e.target.value)}
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'feeSummary',
              'Application Fee Summary',
              <input
                aria-label="Bulk Fee Summary"
                disabled={!enabled.feeSummary}
                value={values.feeSummary}
                onChange={(e) => setFieldValue('feeSummary', e.target.value)}
                placeholder="e.g. Rs 600 (General); Rs 150 (SC/ST) — blank clears"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
              true,
            )}

            {renderFieldRow(
              'qualification',
              'Qualification',
              <input
                aria-label="Bulk Qualification"
                disabled={!enabled.qualification}
                value={values.qualification}
                onChange={(e) => setFieldValue('qualification', e.target.value)}
                placeholder="e.g. Graduate / 12th Pass (blank clears)"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'vacancySummary',
              'Vacancies Summary',
              <input
                aria-label="Bulk Vacancies"
                disabled={!enabled.vacancySummary}
                value={values.vacancySummary}
                onChange={(e) => setFieldValue('vacancySummary', e.target.value)}
                placeholder="e.g. 1,200 posts (blank clears)"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'ageSummary',
              'Age Limit Summary',
              <input
                aria-label="Bulk Age Summary"
                disabled={!enabled.ageSummary}
                value={values.ageSummary}
                onChange={(e) => setFieldValue('ageSummary', e.target.value)}
                placeholder="e.g. 18-27 years (blank clears)"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'eligibilitySummary',
              'Eligibility Summary',
              <input
                aria-label="Bulk Eligibility Summary"
                disabled={!enabled.eligibilitySummary}
                value={values.eligibilitySummary}
                onChange={(e) => setFieldValue('eligibilitySummary', e.target.value)}
                placeholder="Full eligibility condition (blank clears)"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'officialSourceUrl',
              'Official Notice URL',
              <input
                type="url"
                aria-label="Bulk Official Notice URL"
                disabled={!enabled.officialSourceUrl}
                value={values.officialSourceUrl}
                onChange={(e) => setFieldValue('officialSourceUrl', e.target.value)}
                placeholder="https://..."
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}

            {renderFieldRow(
              'officialActionUrl',
              'Official Apply URL',
              <input
                type="url"
                aria-label="Bulk Official Apply URL"
                disabled={!enabled.officialActionUrl}
                value={values.officialActionUrl}
                onChange={(e) => setFieldValue('officialActionUrl', e.target.value)}
                placeholder="https://... (blank clears)"
                className="min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-ink"
              />,
            )}
          </div>

          <div className="border-t border-hairline pt-4">
            <label className="block font-semibold text-ink-secondary" htmlFor="bulk-change-reason">
              Audit / Version History Reason
            </label>
            <input
              id="bulk-change-reason"
              value={changeReason}
              onChange={(e) => setChangeReason(e.target.value)}
              className="mt-1 min-h-9 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-[11px] text-ink-muted">
              {activeFieldKeys.length} field(s) marked to update across {selectedIds.length} exam(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 rounded-xl border border-control bg-subtle px-4 font-semibold text-ink hover:bg-card"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || activeFieldKeys.length === 0}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-ember px-5 font-semibold text-ink hover:bg-ember-hover disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                <span>
                  {saving ? 'Applying...' : `Apply Changes to ${selectedIds.length} Exam(s)`}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
