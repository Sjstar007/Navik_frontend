'use client';

import { useState } from 'react';
import { Upload } from 'lucide-react';
import { adminProxyFetch } from './admin-types';

interface Summary {
  create: number;
  update: number;
  unchanged: number;
  errors: number;
  ready?: number;
}

interface Preview {
  previewId: string;
  summary: Summary;
  rows: {
    rowNumber: number;
    slug: string;
    title: string;
    description: string;
    sourceTitle?: string;
    action: string;
    error: string;
  }[];
}

export function HindiTranslationImport({
  kind = 'authority',
}: {
  kind?: 'authority' | 'opportunity';
}) {
  const opportunity = kind === 'opportunity';
  const path = opportunity ? 'opportunity-translations/import' : 'authority-translations/import';
  const fileLimit = opportunity ? 1_000_000 : 200_000;
  const characterLimit = opportunity ? 750_000 : 100_000;
  const [content, setContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function selectFile(file: File | undefined) {
    setContent('');
    setFileName('');
    setPreview(null);
    setError('');
    setNotice('');
    if (!file) return;
    if (file.size > fileLimit || !file.name.toLowerCase().endsWith('.csv')) {
      setError(`Choose a CSV file up to ${fileLimit / 1000} KB.`);
      return;
    }
    setBusy(true);
    try {
      const csv = await file.text();
      if (csv.length > characterLimit) throw new Error('Split the CSV into smaller batches.');
      setContent(csv);
      setFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read the CSV.');
    } finally {
      setBusy(false);
    }
  }

  async function runPreview() {
    setBusy(true);
    setError('');
    setNotice('');
    setPreview(null);
    try {
      setPreview(
        await adminProxyFetch<Preview>(`${path}/preview`, {
          method: 'POST',
          body: JSON.stringify({ content }),
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not preview the CSV.');
    } finally {
      setBusy(false);
    }
  }

  async function commit(action: 'save' | 'publish' = 'save') {
    if (!preview || (!opportunity && preview.summary.errors)) return;
    const eligible =
      action === 'publish'
        ? (preview.summary.ready ?? 0)
        : preview.summary.create + preview.summary.update;
    if (!eligible) return;
    setBusy(true);
    setError('');
    setNotice('');
    setPreview(null);
    try {
      const result = await adminProxyFetch<Summary & { saved?: number; published?: number }>(
        `${path}/commit`,
        {
          method: 'POST',
          body: JSON.stringify({
            content,
            previewId: preview.previewId,
            ...(opportunity ? { action } : {}),
          }),
        },
      );
      setNotice(
        opportunity
          ? action === 'publish'
            ? `Published ${result.published} Hindi translations.`
            : `Saved ${result.saved} Hindi drafts. Run preview again to review the saved drafts before publishing.`
          : `Saved ${result.create + result.update} Hindi drafts. Open Edit and review to submit and publish them.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the translations.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-hairline bg-card p-4">
      <h2 className="font-semibold">
        {opportunity ? 'Import Hindi opportunity drafts' : 'Import Hindi authority drafts'}
      </h2>
      <p className="text-sm">
        {opportunity
          ? 'Upload a UTF-8 CSV with existing external_id values and Hindi title and summary. Only matched rows can be saved. Publication requires a separate review.'
          : 'Download the template, fill translated_title and translated_summary, and upload it here. Blank translation rows are skipped. Imports save drafts for review.'}
      </p>
      <a className="civic-button-secondary" href={`/api/admin/proxy/${path}/template.csv`} download>
        Download Hindi CSV template
      </a>
      <div className="flex flex-wrap items-center gap-3">
        <label
          className={`civic-button-primary focus-within:outline-2 focus-within:outline-offset-2 ${busy ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
        >
          <Upload aria-hidden="true" className="size-4" />
          <span>Choose Hindi CSV file</span>
          <input
            type="file"
            className="sr-only"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              void selectFile(file);
            }}
          />
        </label>
        <span className="break-all text-sm text-ink-secondary" aria-live="polite">
          {fileName || `No file selected · CSV up to ${fileLimit / 1000} KB`}
        </span>
      </div>
      <button
        type="button"
        className="civic-button-secondary disabled:opacity-50"
        onClick={() => void runPreview()}
        disabled={busy || !content}
      >
        Preview Hindi CSV
      </button>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {preview && (
        <>
          <p role="status">
            Creates {preview.summary.create} · Updates {preview.summary.update} · Unchanged{' '}
            {preview.summary.unchanged} · Errors {preview.summary.errors}
            {opportunity && ` · Ready to publish ${preview.summary.ready ?? 0}`}
          </p>
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Row</th>
                  <th>{opportunity ? 'External ID / English source' : 'Authority'}</th>
                  <th>Hindi draft</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr className="border-t border-hairline align-top" key={row.rowNumber}>
                    <td className="p-2">{row.rowNumber}</td>
                    <td className="p-2">
                      {row.slug}
                      {row.sourceTitle && <p>{row.sourceTitle}</p>}
                    </td>
                    <td lang="hi" className="p-2">
                      <strong>{row.title}</strong>
                      <p className="whitespace-pre-wrap">{row.description}</p>
                    </td>
                    <td className="p-2">{row.error || row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="civic-button-primary disabled:opacity-50"
            disabled={
              busy ||
              (!opportunity && preview.summary.errors > 0) ||
              !(preview.summary.create + preview.summary.update)
            }
            onClick={() => void commit()}
          >
            {opportunity
              ? `Save ${preview.summary.create + preview.summary.update} Hindi drafts`
              : 'Save Hindi drafts'}
          </button>
          {opportunity && !!preview.summary.ready && (
            <button
              type="button"
              className="civic-button-secondary ml-2"
              disabled={busy}
              onClick={() => void commit('publish')}
            >
              Publish {preview.summary.ready} reviewed Hindi translations
            </button>
          )}
        </>
      )}
    </section>
  );
}
