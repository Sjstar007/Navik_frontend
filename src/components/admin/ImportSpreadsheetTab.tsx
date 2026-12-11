'use client';

import { HindiTranslationImport } from './HindiTranslationImport';
import { useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { adminProxyFetch } from './admin-types';

interface ImportPreviewRow {
  rowNumber: number;
  externalId: string | null;
  slug: string;
  title: string;
  authorityName: string;
  category: string;
  region: string;
  feeSummary: string | null;
  targetStatus: string;
  action: 'CREATE' | 'UPDATE' | 'ERROR';
  errors: string[];
  changedFields: string[];
  pyqCount?: number;
  hasExamDate?: boolean;
  preservedPublished?: boolean;
}

interface PreviewResponse {
  summary: { total: number; create: number; update: number; error: number };
  truncated?: boolean;
  rows: ImportPreviewRow[];
}

export function ImportSpreadsheetTab({ onCommitted }: { onCommitted: () => void }) {
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [target, setTarget] = useState<'opportunity' | 'authority'>('opportunity');

  return (
    <div className="space-y-6">
      <label className="block max-w-xs space-y-2 text-sm font-semibold text-ink">
        <span className="block">Upload language</span>
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value === 'hi' ? 'hi' : 'en')}
          className="w-full rounded-lg border border-control bg-card px-3 py-2"
        >
          <option value="en">English</option>
          <option value="hi" lang="hi">
            हिंदी (Hindi)
          </option>
        </select>
      </label>
      {language === 'hi' ? (
        <>
          <label className="block max-w-xs space-y-2 text-sm font-semibold text-ink">
            <span className="block">Hindi CSV type</span>
            <select
              value={target}
              onChange={(event) =>
                setTarget(event.target.value === 'authority' ? 'authority' : 'opportunity')
              }
              className="w-full rounded-lg border border-control bg-card px-3 py-2"
            >
              <option value="opportunity">Exam and opportunity listings</option>
              <option value="authority">Authority translations</option>
            </select>
          </label>
          <HindiTranslationImport key={target} kind={target} />
        </>
      ) : (
        <EnglishSpreadsheetImport onCommitted={onCommitted} />
      )}
    </div>
  );
}

function EnglishSpreadsheetImport({ onCommitted }: { onCommitted: () => void }) {
  const [fileName, setFileName] = useState('');
  const [format, setFormat] = useState<'csv' | 'xlsx'>('csv');
  const [content, setContent] = useState('');
  const [autoPublishVerified, setAutoPublishVerified] = useState(false);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commitResult, setCommitResult] = useState<{
    created: number;
    updated: number;
    pyqsAdded: number;
    eventsSynced?: number;
    skippedErrors: number;
  } | null>(null);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPreview(null);
    setCommitResult(null);
    setFileName(file.name);

    const isXlsx = file.name.toLowerCase().endsWith('.xlsx');
    setFormat(isXlsx ? 'xlsx' : 'csv');
    setContent('');
    setBusy(true);

    try {
      if (file.size > 4 * 1024 * 1024) {
        throw new Error('The selected spreadsheet exceeds 4 MB.');
      }
      if (isXlsx) {
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => reject(new Error('Could not read the selected spreadsheet.'));
          reader.readAsDataURL(file);
        });
        setContent(data);
      } else {
        setContent(await file.text());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read the selected spreadsheet.');
    } finally {
      setBusy(false);
    }
  };

  const runPreview = async () => {
    if (!content) {
      setError('Select a CSV or XLSX file first (or paste CSV text below).');
      return;
    }
    setBusy(true);
    setError(null);
    setCommitResult(null);
    setPreview(null);
    try {
      const data = await adminProxyFetch<PreviewResponse>('import/preview', {
        method: 'POST',
        body: JSON.stringify({
          fileName: fileName || 'pasted.csv',
          format,
          content,
          autoPublishVerified,
        }),
      });
      setPreview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview failed');
    } finally {
      setBusy(false);
    }
  };

  const runCommit = async () => {
    if (busy || !content || !preview || preview.summary.create + preview.summary.update === 0)
      return;
    setBusy(true);
    setError(null);
    try {
      const res = await adminProxyFetch<{
        created: number;
        updated: number;
        pyqsAdded: number;
        eventsSynced?: number;
        skippedErrors: number;
      }>('import/commit', {
        method: 'POST',
        body: JSON.stringify({
          fileName: fileName || 'pasted.csv',
          format,
          content,
          autoPublishVerified,
        }),
      });
      setCommitResult(res);
      setPreview(null);
      onCommitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import commit failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline bg-card p-6">
        <div>
          <h2 className="text-base font-bold text-ink">CSV &amp; Excel (.xlsx) Exam Importer</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Supports the 22-column AvsarPath CSV template plus optional <code>exam_date</code>,{' '}
            <code>PYQ_2021</code>–<code>PYQ_2026</code>, and <code>MASTER</code> workbook columns (
            <code>YYYY-MM-DD</code>, <code>DD/MM/YYYY</code>, or Excel dates).
          </p>
        </div>

        <a
          href="/api/admin/proxy/import/template.csv"
          download="avsarpath-exam-import-template.csv"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-control bg-subtle px-4 text-xs font-semibold text-ink hover:bg-[#FDECE4]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download CSV Template</span>
        </a>
      </div>

      <div className="space-y-4 rounded-2xl border border-hairline bg-card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-control bg-subtle p-6 text-center hover:border-ember">
            <FileSpreadsheet className="h-7 w-7 text-ember" aria-hidden="true" />
            <span className="mt-2 text-xs font-semibold text-ink">
              {fileName ? `Selected: ${fileName}` : 'Choose .csv or .xlsx file'}
            </span>
            <span className="mt-1 text-[11px] text-ink-muted">Max 4MB spreadsheet</span>
            <input
              type="file"
              accept=".csv,.xlsx,text/csv"
              disabled={busy}
              onChange={handleFilePick}
              className="visually-hidden"
            />
          </label>

          <div className="flex flex-col justify-between space-y-3 rounded-xl border border-hairline bg-subtle p-4 text-xs">
            <label className="flex items-start gap-2.5 text-ink">
              <input
                type="checkbox"
                checked={autoPublishVerified}
                disabled={busy}
                onChange={(e) => {
                  setAutoPublishVerified(e.target.checked);
                  setPreview(null);
                  setCommitResult(null);
                }}
                className="mt-0.5"
              />
              <span>
                <strong>Auto-publish &ldquo;Verified&rdquo; rows</strong> — if checked, rows marked{' '}
                <code>Verified</code> publish directly; otherwise all imported items safely stage in{' '}
                <code>NEEDS_REVIEW</code>.
              </span>
            </label>

            <button
              type="button"
              disabled={busy || !content}
              onClick={runPreview}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-ember px-5 text-xs font-semibold text-ink hover:bg-ember-hover disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Parsing...' : 'Run Dry-Run Preview & Diff'}</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary">
            Or paste raw CSV text directly
          </label>
          <textarea
            rows={4}
            value={format === 'csv' ? content : '(Binary XLSX loaded — ready for preview)'}
            readOnly={busy || format === 'xlsx'}
            onChange={(e) => {
              setFormat('csv');
              setFileName('manual-paste.csv');
              setContent(e.target.value);
              setPreview(null);
              setCommitResult(null);
            }}
            placeholder="external_id,title,authority,category,region,fee,official_notice_url,verification_status"
            className="mt-1.5 w-full rounded-xl border border-control bg-subtle p-3 font-mono text-xs text-ink"
          />
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
        >
          {error}
        </div>
      ) : null}

      {commitResult ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-950"
        >
          Import complete: <strong>{commitResult.created}</strong> created,{' '}
          <strong>{commitResult.updated}</strong> updated, <strong>{commitResult.pyqsAdded}</strong>{' '}
          PYQs linked
          {typeof commitResult.eventsSynced === 'number' && commitResult.eventsSynced > 0 ? (
            <>
              , <strong>{commitResult.eventsSynced}</strong> exam schedule events synced
            </>
          ) : null}
          , <strong>{commitResult.skippedErrors}</strong> skipped due to validation errors.
        </div>
      ) : null}

      {preview ? (
        <div className="space-y-4 rounded-2xl border border-hairline bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-lg bg-subtle px-3 py-1 text-ink">
                Total: {preview.summary.total}
              </span>
              <span className="rounded-lg bg-emerald-50 px-3 py-1 text-emerald-900">
                New: {preview.summary.create}
              </span>
              <span className="rounded-lg bg-[#FDECE4] px-3 py-1 text-ink">
                Updates: {preview.summary.update}
              </span>
              <span className="rounded-lg bg-rose-50 px-3 py-1 text-rose-900">
                Errors: {preview.summary.error}
              </span>
            </div>

            {preview.summary.create + preview.summary.update > 0 ? (
              <button
                type="button"
                disabled={busy}
                onClick={runCommit}
                className="inline-flex min-h-10 items-center rounded-xl bg-[#0f766e] px-5 text-xs font-semibold text-white hover:bg-[#115e59] disabled:opacity-60"
              >
                {busy
                  ? 'Importing...'
                  : `Confirm & Import ${preview.summary.create + preview.summary.update} Valid Rows`}
              </button>
            ) : null}
          </div>

          {preview.summary.error === preview.summary.total && preview.summary.total > 0 && (
            <p role="status" className="text-xs text-rose-900">
              No rows can be imported. Correct the validation errors below and run a new preview.
            </p>
          )}

          {preview.truncated ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Showing the first 200 rows in the preview table. Confirming will import all{' '}
              <strong>{preview.summary.create + preview.summary.update}</strong> valid rows.
            </p>
          ) : null}

          <div className="max-h-96 overflow-auto rounded-xl border border-hairline">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 border-b border-hairline bg-subtle text-[11px] text-ink-muted">
                <tr>
                  <th className="px-3 py-2">Row</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2">Target Status</th>
                  <th className="px-3 py-2">Changes / Extras / Errors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {preview.rows.map((r) => (
                  <tr key={r.rowNumber}>
                    <td className="tabular-nums px-3 py-2">{r.rowNumber}</td>
                    <td className="px-3 py-2 font-semibold">{r.action}</td>
                    <td className="px-3 py-2">{r.title}</td>
                    <td className="px-3 py-2">
                      <span>{r.targetStatus}</span>
                      {r.preservedPublished ? (
                        <span className="ml-1.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                          kept live
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2">
                      {r.errors.length > 0 ? (
                        <span className="text-rose-700">{r.errors.join(' ')}</span>
                      ) : (
                        <span className="text-ink-secondary">
                          {r.changedFields.join(', ')}
                          {r.pyqCount ? ` · ${r.pyqCount} PYQ(s)` : ''}
                          {r.hasExamDate ? ' · Exam date' : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
