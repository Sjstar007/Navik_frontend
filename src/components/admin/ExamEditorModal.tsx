'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, FileText, History, Plus, Trash2, X } from 'lucide-react';
import {
  adminProxyFetch,
  type AdminAuthorityOption,
  type AdminOpportunityDetail,
} from './admin-types';
import { PUBLIC_WORKFLOW_TEXT } from '@/lib/seo';
import { ALL_JOB_HUBS, CATEGORY_HUBS } from '@/lib/catalog-config';
import { SearchableAuthoritySelect } from './SearchableAuthoritySelect';

const categoryGroups = [
  {
    label: 'Recruitment and exams',
    options: [
      { slug: 'psc-central', shortTitle: 'Civil Services & Central' },
      ...ALL_JOB_HUBS.filter((hub) => ['ssc', 'banking', 'railways'].includes(hub.slug)),
      { slug: 'defence', shortTitle: 'Defence' },
      { slug: 'teaching', shortTitle: 'Teaching' },
      { slug: 'police', shortTitle: 'Police' },
      { slug: 'psu', shortTitle: 'Public Sector Undertakings (PSU)' },
    ],
  },
  {
    label: 'State recruitment',
    options: ALL_JOB_HUBS.filter((hub) => !['ssc', 'banking', 'railways'].includes(hub.slug)),
  },
  {
    label: 'Other public listings',
    options: Object.values(CATEGORY_HUBS).filter((hub) => hub.slug !== 'updates'),
  },
];

const knownCategories = new Set(
  categoryGroups.flatMap(({ options }) => options.map(({ slug }) => slug)),
);

interface ExamEditorModalProps {
  opportunityId: string | null; // null = create mode
  authorities: AdminAuthorityOption[];
  onClose: () => void;
  onSaved: () => void;
}

function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export function ExamEditorModal({
  opportunityId,
  authorities,
  onClose,
  onSaved,
}: ExamEditorModalProps) {
  const [loading, setLoading] = useState(Boolean(opportunityId));
  const [saving, setSaving] = useState(false);
  const [confirmingSave, setConfirmingSave] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'details' | 'pyq' | 'timeline' | 'history'>(
    'details',
  );
  const [detail, setDetail] = useState<AdminOpportunityDetail | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [authorityId, setAuthorityId] = useState(authorities[0]?.id ?? '');
  const [category, setCategory] = useState('psc-central');
  const [customCategory, setCustomCategory] = useState(false);
  const [opportunityType, setOpportunityType] = useState('EXAM');
  const [region, setRegion] = useState('All India');
  const [noticeNumber, setNoticeNumber] = useState('');
  const [qualification, setQualification] = useState('');
  const [feeSummary, setFeeSummary] = useState('');
  const [eligibilitySummary, setEligibilitySummary] = useState('');
  const [vacancySummary, setVacancySummary] = useState('');
  const [ageSummary, setAgeSummary] = useState('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState('');
  const [officialActionUrl, setOfficialActionUrl] = useState('');
  const [applicationOpenAt, setApplicationOpenAt] = useState('');
  const [applicationCloseAt, setApplicationCloseAt] = useState('');
  const [lifecycleStatus, setLifecycleStatus] = useState('NOTIFIED');
  const [publicationStatus, setPublicationStatus] = useState('NEEDS_REVIEW');
  const [confidenceStatus, setConfidenceStatus] = useState('NEEDS_REVIEW');
  const [summary, setSummary] = useState('');
  const [changeReason, setChangeReason] = useState('');

  // Sub-forms: PYQ, Event, Corrigendum
  const [pyqYear, setPyqYear] = useState(String(new Date().getFullYear() - 1));
  const [pyqTitle, setPyqTitle] = useState('');
  const [pyqUrl, setPyqUrl] = useState('');
  const [pyqSourceTitle, setPyqSourceTitle] = useState('');

  const [evtType, setEvtType] = useState('EXAM_SCHEDULE');
  const [evtStatus, setEvtStatus] = useState('Upcoming');
  const [evtTitle, setEvtTitle] = useState('');
  const [evtDate, setEvtDate] = useState('');

  const [corrRef, setCorrRef] = useState('');
  const [corrDate, setCorrDate] = useState('');
  const [corrChange, setCorrChange] = useState('');

  const loadDetail = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminProxyFetch<AdminOpportunityDetail>(`opportunities/${id}`);
      setDetail(data);
      setTitle(data.title);
      setAuthorityId(data.authorityId);
      setCategory(data.category);
      setCustomCategory(!knownCategories.has(data.category));
      setOpportunityType(data.opportunityType);
      setRegion(data.region);
      setNoticeNumber(data.noticeNumber ?? '');
      setQualification(data.qualification ?? '');
      setFeeSummary(data.feeSummary ?? '');
      setEligibilitySummary(data.eligibilitySummary ?? '');
      setVacancySummary(data.vacancySummary ?? '');
      setAgeSummary(data.ageSummary ?? '');
      setOfficialSourceUrl(data.officialSourceUrl);
      setOfficialActionUrl(data.officialActionUrl ?? '');
      setApplicationOpenAt(toDateInputValue(data.applicationOpenAt));
      setApplicationCloseAt(toDateInputValue(data.applicationCloseAt));
      setLifecycleStatus(data.lifecycleStatus);
      setPublicationStatus(data.publicationStatus);
      setConfidenceStatus(data.confidenceStatus);
      setSummary(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load exam.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (opportunityId) {
      void loadDetail(opportunityId);
    } else if (authorities[0]?.id && !authorityId) {
      setAuthorityId(authorities[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunityId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveSuccess(null);

    if (PUBLIC_WORKFLOW_TEXT.test(title) || PUBLIC_WORKFLOW_TEXT.test(summary)) {
      setError('Remove editorial workflow instructions from the public title and summary.');
      return;
    }

    if (opportunityId && !confirmingSave) {
      setConfirmingSave(true);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        authorityId,
        category,
        opportunityType,
        region,
        noticeNumber: noticeNumber || null,
        qualification: qualification || null,
        feeSummary: feeSummary || null,
        eligibilitySummary: eligibilitySummary || null,
        vacancySummary: vacancySummary || null,
        ageSummary: ageSummary || null,
        officialSourceUrl,
        officialActionUrl: officialActionUrl || null,
        applicationOpenAt: applicationOpenAt || null,
        applicationCloseAt: applicationCloseAt || null,
        lifecycleStatus,
        publicationStatus,
        confidenceStatus,
        summary,
        changeReason: changeReason || undefined,
      };

      if (opportunityId) {
        const updated = await adminProxyFetch<AdminOpportunityDetail>(
          `opportunities/${opportunityId}`,
          { method: 'PATCH', body: JSON.stringify(payload) },
        );
        setDetail(updated);
        setConfirmingSave(false);
        setSaveSuccess('Changes saved to live record.');
      } else {
        await adminProxyFetch<AdminOpportunityDetail>('opportunities', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      onSaved();
      if (!opportunityId) {
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
      setConfirmingSave(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAddPyq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setError(null);
    try {
      await adminProxyFetch(`opportunities/${detail.id}/papers`, {
        method: 'POST',
        body: JSON.stringify({
          year: Number(pyqYear),
          title: pyqTitle,
          paperUrl: pyqUrl,
          sourceTitle: pyqSourceTitle || null,
          confidenceStatus: 'VERIFIED',
        }),
      });
      setPyqTitle('');
      setPyqUrl('');
      setPyqSourceTitle('');
      await loadDetail(detail.id);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add paper.');
    }
  };

  const handleDeletePyq = async (paperId: string) => {
    if (!detail) return;
    await adminProxyFetch(`opportunities/${detail.id}/papers/${paperId}`, { method: 'DELETE' });
    await loadDetail(detail.id);
    onSaved();
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setError(null);
    try {
      await adminProxyFetch(`opportunities/${detail.id}/events`, {
        method: 'POST',
        body: JSON.stringify({
          eventType: evtType,
          eventStatus: evtStatus,
          title: evtTitle,
          eventAt: evtDate || null,
          confidenceStatus: 'VERIFIED',
        }),
      });
      setEvtTitle('');
      setEvtDate('');
      await loadDetail(detail.id);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add event.');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!detail) return;
    await adminProxyFetch(`opportunities/${detail.id}/events/${eventId}`, { method: 'DELETE' });
    await loadDetail(detail.id);
    onSaved();
  };

  const handleAddCorrigendum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setError(null);
    try {
      await adminProxyFetch(`opportunities/${detail.id}/corrigenda`, {
        method: 'POST',
        body: JSON.stringify({
          noticeReference: corrRef,
          issuedAt: corrDate || null,
          summaryOfChange: corrChange,
        }),
      });
      setCorrRef('');
      setCorrDate('');
      setCorrChange('');
      await loadDetail(detail.id);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add corrigendum.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={opportunityId ? 'Edit Exam Details' : 'Create New Exam'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-hairline bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-hairline bg-canvas px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-ink">
              {opportunityId ? detail?.title || 'Edit Exam Details' : 'Create New Exam'}
            </h2>
            {detail ? (
              <p className="text-xs text-ink-muted">
                Slug: <code>{detail.slug}</code> &middot;{' '}
                <a
                  href={`/opportunities/${detail.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-ember-text hover:underline"
                >
                  <span>Preview public page</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exam editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-control bg-card text-ink hover:bg-subtle"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {opportunityId ? (
          <div className="flex gap-2 border-b border-hairline bg-card px-6 pt-2 text-xs font-semibold">
            {(
              [
                ['details', 'Exam Details & Fee'],
                ['pyq', `Previous Year Papers (${detail?.previousYearPapers.length ?? 0})`],
                [
                  'timeline',
                  `Timeline & Corrigenda (${(detail?.events.length ?? 0) + (detail?.corrigenda.length ?? 0)})`,
                ],
                ['history', `Versions (${detail?.versions.length ?? 0})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveSubTab(key)}
                className={`border-b-2 px-2 py-2.5 transition-colors ${
                  activeSubTab === key
                    ? 'border-ember text-ink'
                    : 'border-transparent text-ink-secondary hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto p-6">
          {error ? (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
            >
              {error}
            </div>
          ) : null}

          {saveSuccess ? (
            <div
              role="status"
              className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
            >
              {saveSuccess}
            </div>
          ) : null}

          {loading ? (
            <p className="text-sm text-ink-secondary">Loading exam details...</p>
          ) : activeSubTab === 'details' ? (
            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Exam / Opportunity Title *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink focus:border-ember focus:bg-card"
                  />
                </div>

                <fieldset className="grid gap-4 rounded-lg border border-control p-3 sm:col-span-2 sm:grid-cols-2">
                  <legend className="px-1 text-xs font-semibold text-ink-secondary">
                    Taxonomy
                  </legend>
                  <div>
                    <label
                      htmlFor="exam-category"
                      className="block text-xs font-semibold text-ink-secondary"
                    >
                      Category *
                    </label>
                    <select
                      id="exam-category"
                      value={customCategory ? '' : category}
                      onChange={(event) => {
                        setCustomCategory(!event.target.value);
                        setCategory(event.target.value);
                      }}
                      className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                    >
                      {categoryGroups.map(({ label, options }) => (
                        <optgroup key={label} label={label}>
                          {options.map(({ slug, shortTitle }) => (
                            <option key={slug} value={slug}>
                              {shortTitle}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="">Custom category</option>
                    </select>
                    {customCategory ? (
                      <label className="mt-2 block text-xs font-semibold text-ink-secondary">
                        Custom category slug *
                        <input
                          required
                          value={category}
                          onChange={(event) => setCategory(event.target.value)}
                          className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                        />
                      </label>
                    ) : null}
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-ink-secondary">
                      Subcategory (conducting authority) *
                    </span>
                    <SearchableAuthoritySelect
                      ariaLabel="Subcategory (conducting authority)"
                      authorities={authorities}
                      value={authorityId}
                      onChange={setAuthorityId}
                    />
                  </div>
                </fieldset>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">Region *</label>
                  <input
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">Type *</label>
                  <select
                    value={opportunityType}
                    onChange={(e) => setOpportunityType(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  >
                    {[
                      'EXAM',
                      'JOB',
                      'ADMIT_CARD',
                      'ANSWER_KEY',
                      'RESULT',
                      'ADMISSION',
                      'COURSE',
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Publication Status *
                  </label>
                  <select
                    value={publicationStatus}
                    onChange={(e) => setPublicationStatus(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 font-semibold text-ink"
                  >
                    {['NEEDS_REVIEW', 'PUBLISHED', 'DRAFT', 'APPROVED', 'ARCHIVED', 'REJECTED'].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Lifecycle Status *
                  </label>
                  <select
                    value={lifecycleStatus}
                    onChange={(e) => setLifecycleStatus(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  >
                    {[
                      'NOTIFIED',
                      'APPLICATION_OPEN',
                      'APPLICATION_CLOSED',
                      'ADMIT_CARD_OUT',
                      'ANSWER_KEY_OUT',
                      'RESULT_DECLARED',
                      'POSTPONED',
                      'TENTATIVE',
                      'EXPECTED',
                      'EXPIRED',
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Verification Confidence
                  </label>
                  <select
                    value={confidenceStatus}
                    onChange={(e) => setConfidenceStatus(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  >
                    {['VERIFIED', 'PARTIALLY_VERIFIED', 'TENTATIVE', 'NEEDS_REVIEW'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Notice / Advt Number
                  </label>
                  <input
                    value={noticeNumber}
                    onChange={(e) => setNoticeNumber(e.target.value)}
                    placeholder="e.g. Advt. No. 01/2026"
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Application Fee Breakdown
                  </label>
                  <input
                    value={feeSummary}
                    onChange={(e) => setFeeSummary(e.target.value)}
                    placeholder="e.g. Rs 600 (General); Rs 150 (SC/ST/Women)"
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Qualification
                  </label>
                  <input
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Vacancies
                  </label>
                  <input
                    value={vacancySummary}
                    onChange={(e) => setVacancySummary(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Age Conditions
                  </label>
                  <input
                    value={ageSummary}
                    onChange={(e) => setAgeSummary(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Eligibility Summary
                  </label>
                  <input
                    value={eligibilitySummary}
                    onChange={(e) => setEligibilitySummary(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Application Open Date (IST)
                  </label>
                  <input
                    type="date"
                    value={applicationOpenAt}
                    onChange={(e) => setApplicationOpenAt(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Application Close Date (IST)
                  </label>
                  <input
                    type="date"
                    value={applicationCloseAt}
                    onChange={(e) => setApplicationCloseAt(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Official Notice URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={officialSourceUrl}
                    onChange={(e) => setOfficialSourceUrl(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Official Apply URL
                  </label>
                  <input
                    type="url"
                    value={officialActionUrl}
                    onChange={(e) => setOfficialActionUrl(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Overview &amp; Selection Summary *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-control bg-subtle p-3 text-ink"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Edit Reason (Audit Trail)
                  </label>
                  <input
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    placeholder="e.g. Updated fee breakdown from Advt PDF"
                    className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
                  />
                </div>
              </div>

              {confirmingSave ? (
                <div
                  role="alertdialog"
                  aria-label="Confirm saving changes"
                  className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
                >
                  <p className="font-bold">Confirm update to live exam record?</p>
                  <ul className="mt-2 space-y-1 text-[11px]">
                    <li>
                      <strong>Title:</strong> {title}
                    </li>
                    <li>
                      <strong>Publication:</strong> {publicationStatus} &middot;{' '}
                      <strong>Lifecycle:</strong> {lifecycleStatus}
                    </li>
                    <li>
                      <strong>Close Date:</strong> {applicationCloseAt || 'Not stated'}
                    </li>
                  </ul>
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setConfirmingSave(false)}
                      className="inline-flex min-h-9 items-center rounded-lg border border-control bg-card px-3 font-semibold text-ink hover:bg-subtle"
                    >
                      Back to Edit
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-9 items-center rounded-lg bg-ember px-4 font-semibold text-ink hover:bg-ember-hover disabled:opacity-60"
                    >
                      {saving ? 'Saving...' : 'Confirm & Save'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end gap-3 border-t border-hairline pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-10 items-center rounded-xl border border-control bg-card px-4 text-xs font-semibold text-ink hover:bg-subtle"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-10 items-center rounded-xl bg-ember px-5 text-xs font-semibold text-ink hover:bg-ember-hover disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : opportunityId ? 'Save Changes' : 'Create Exam'}
                  </button>
                </div>
              )}
            </form>
          ) : activeSubTab === 'pyq' && detail ? (
            <div className="space-y-6">
              <form
                onSubmit={handleAddPyq}
                className="grid gap-3 rounded-xl border border-hairline bg-subtle p-4 sm:grid-cols-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">Year *</label>
                  <input
                    type="number"
                    required
                    value={pyqYear}
                    onChange={(e) => setPyqYear(e.target.value)}
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Paper Title *
                  </label>
                  <input
                    required
                    value={pyqTitle}
                    onChange={(e) => setPyqTitle(e.target.value)}
                    placeholder="e.g. 70th CCE Prelims GS Question Paper"
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Official Paper PDF URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={pyqUrl}
                    onChange={(e) => setPyqUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Source Label
                  </label>
                  <input
                    value={pyqSourceTitle}
                    onChange={(e) => setPyqSourceTitle(e.target.value)}
                    placeholder="Official Portal"
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-lg bg-ember px-3 text-xs font-semibold text-ink hover:bg-ember-hover"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add PYQ</span>
                  </button>
                </div>
              </form>

              {detail.previousYearPapers.length > 0 ? (
                <ul className="divide-y divide-hairline rounded-xl border border-hairline">
                  {detail.previousYearPapers.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-3 p-3.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums rounded bg-raised px-2 py-0.5 font-bold text-ink">
                            {p.year}
                          </span>
                          <FileText className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                          <span className="truncate font-semibold text-ink">{p.title}</span>
                        </div>
                        <a
                          href={p.paperUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block truncate text-teal-800 hover:underline"
                        >
                          {p.paperUrl}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePyq(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-muted">No previous year papers added yet.</p>
              )}
            </div>
          ) : activeSubTab === 'timeline' && detail ? (
            <div className="space-y-6">
              <form
                onSubmit={handleAddEvent}
                className="grid gap-3 rounded-xl border border-hairline bg-subtle p-4 sm:grid-cols-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Event Type
                  </label>
                  <select
                    value={evtType}
                    onChange={(e) => setEvtType(e.target.value)}
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2 text-xs text-ink"
                  >
                    {[
                      'EXAM_SCHEDULE',
                      'APPLICATION_OPEN',
                      'APPLICATION_CLOSE',
                      'ADMIT_CARD',
                      'ANSWER_KEY',
                      'RESULT',
                      'CORRIGENDUM',
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink-secondary">Title *</label>
                  <input
                    required
                    value={evtTitle}
                    onChange={(e) => setEvtTitle(e.target.value)}
                    placeholder="e.g. Prelims Exam Date"
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Date (IST)
                  </label>
                  <input
                    type="date"
                    value={evtDate}
                    onChange={(e) => setEvtDate(e.target.value)}
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2 text-xs text-ink"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Stage Label *
                  </label>
                  <input
                    required
                    value={evtStatus}
                    onChange={(e) => setEvtStatus(e.target.value)}
                    className="mt-1 min-h-9 w-full rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="min-h-9 w-full rounded-lg bg-ember px-3 text-xs font-semibold text-ink hover:bg-ember-hover"
                  >
                    Add Event
                  </button>
                </div>
              </form>

              <ul className="divide-y divide-hairline rounded-xl border border-hairline">
                {detail.events.map((evt) => (
                  <li key={evt.id} className="flex items-center justify-between gap-3 p-3 text-xs">
                    <div>
                      <p className="font-semibold text-ink">{evt.title || evt.eventType}</p>
                      <p className="text-ink-muted">
                        {evt.eventStatus} &middot; {evt.eventAt?.slice(0, 10) ?? 'Date TBA'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(evt.id)}
                      className="rounded-lg border border-rose-200 px-2 py-1 text-rose-700 hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>

              <form
                onSubmit={handleAddCorrigendum}
                className="grid gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:grid-cols-3"
              >
                <input
                  required
                  value={corrRef}
                  onChange={(e) => setCorrRef(e.target.value)}
                  placeholder="Corrigendum Ref (e.g. Memo 04/2026)"
                  className="min-h-9 rounded-lg border border-control bg-card px-2.5 text-xs text-ink"
                />
                <input
                  type="date"
                  value={corrDate}
                  onChange={(e) => setCorrDate(e.target.value)}
                  className="min-h-9 rounded-lg border border-control bg-card px-2 text-xs text-ink"
                />
                <button
                  type="submit"
                  className="min-h-9 rounded-lg bg-ember px-3 text-xs font-semibold text-ink hover:bg-ember-hover"
                >
                  Add Corrigendum
                </button>
                <input
                  required
                  value={corrChange}
                  onChange={(e) => setCorrChange(e.target.value)}
                  placeholder="Summary of change..."
                  className="min-h-9 rounded-lg border border-control bg-card px-2.5 text-xs text-ink sm:col-span-3"
                />
              </form>
            </div>
          ) : activeSubTab === 'history' && detail ? (
            <ul className="divide-y divide-hairline rounded-xl border border-hairline">
              {detail.versions.map((v) => (
                <li key={v.id} className="p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <History className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />v
                      {v.versionNumber} &middot; {v.changeReason}
                    </span>
                    <span className="tabular-nums text-ink-muted">{v.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="mt-1 text-ink-secondary">
                    Changed: {Array.isArray(v.changedFields) ? v.changedFields.join(', ') : '—'} (by{' '}
                    {v.actorEmail})
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
