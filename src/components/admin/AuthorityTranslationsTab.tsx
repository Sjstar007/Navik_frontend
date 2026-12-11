'use client';

import { useEffect, useState } from 'react';
import { HindiTranslationImport } from './HindiTranslationImport';
import { adminProxyFetch, type AdminAuthorityOption } from './admin-types';

interface TranslationReview {
  source: { name: string; description: string | null; revision: string };
  draft: {
    draftName: string;
    draftDescription: string;
    reviewStatus: 'DRAFT' | 'NEEDS_REVIEW' | 'PUBLISHED';
    version: number;
    publishedName: string | null;
    publishedDescription: string | null;
  } | null;
  draftNeedsRefresh: boolean;
  publishedNeedsReview: boolean;
}

export function AuthorityTranslationsTab({ authorities }: { authorities: AdminAuthorityOption[] }) {
  const [slug, setSlug] = useState('');
  const [importing, setImporting] = useState(false);
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Hindi translation workflow">
        <button
          type="button"
          className="civic-button-secondary"
          aria-pressed={!importing}
          onClick={() => setImporting(false)}
        >
          Edit and review
        </button>
        <button
          type="button"
          className="civic-button-secondary"
          aria-pressed={importing}
          onClick={() => setImporting(true)}
        >
          Import Hindi CSV
        </button>
      </div>
      {importing ? (
        <HindiTranslationImport />
      ) : (
        <>
          <label className="block max-w-lg text-sm font-semibold">
            Authority
            <select
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              className="mt-2 w-full rounded-lg border border-control bg-card p-2"
            >
              <option value="">Choose an authority</option>
              {authorities.map((authority) => (
                <option key={authority.slug} value={authority.slug}>
                  {authority.name}
                </option>
              ))}
            </select>
          </label>
          {slug ? <TranslationEditor key={slug} slug={slug} /> : null}
        </>
      )}
    </section>
  );
}

function TranslationEditor({ slug }: { slug: string }) {
  const path = `authorities/${slug}/translations/hi`;
  const [data, setData] = useState<TranslationReview | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    adminProxyFetch<TranslationReview>(path)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setName(result.draft?.draftName ?? '');
        setDescription(result.draft?.draftDescription ?? '');
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Translation could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [path, reload]);

  const dirty =
    name !== (data?.draft?.draftName ?? '') ||
    description !== (data?.draft?.draftDescription ?? '');
  const status = data?.draft?.reviewStatus;
  const version = data?.draft?.version ?? null;

  async function update(action: 'save' | 'submit' | 'publish') {
    if (!data || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await adminProxyFetch<TranslationReview>(path, {
        method: 'PATCH',
        body: JSON.stringify({
          action,
          sourceRevision: data.source.revision,
          version,
          ...(action === 'save' ? { name, description } : {}),
        }),
      });
      setData(result);
      setName(result.draft?.draftName ?? '');
      setDescription(result.draft?.draftDescription ?? '');
      setNotice(
        {
          save: 'Draft saved.',
          submit: 'Sent for review.',
          publish: 'Hindi translation published.',
        }[action],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  function reloadSource() {
    setData(null);
    setError('');
    setNotice('');
    setReload((current) => current + 1);
  }

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3">
          {error}{' '}
          <button type="button" className="underline" onClick={reloadSource}>
            Reload translation
          </button>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      {!data && !error && <p role="status">Loading translation…</p>}
      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="space-y-2 rounded-xl border border-hairline bg-card p-4">
              <h2 className="font-semibold">English source</h2>
              <p>{data.source.name}</p>
              <p>{data.source.description ?? 'No description.'}</p>
            </article>
            <div className="space-y-3 rounded-xl border border-hairline bg-card p-4">
              <h2 className="font-semibold">Hindi draft</h2>
              <p>Review state: {status?.replaceAll('_', ' ') ?? 'No draft'}</p>
              <label className="block text-sm">
                Hindi name
                <input
                  lang="hi"
                  value={name}
                  maxLength={200}
                  disabled={busy}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-control p-2"
                />
              </label>
              <label className="block text-sm">
                Hindi description
                <textarea
                  lang="hi"
                  rows={5}
                  value={description}
                  maxLength={4000}
                  disabled={busy}
                  onChange={(event) => setDescription(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-control p-2"
                />
              </label>
            </div>
          </div>
          {data.publishedNeedsReview && (
            <p role="status">
              The English source changed. The public page uses English until a new translation is
              published.
            </p>
          )}
          {data.draftNeedsRefresh && (
            <p role="status">
              Review this draft against the updated English source and save it again.
            </p>
          )}
          {data.draft?.publishedName && !data.publishedNeedsReview && (
            <div className="space-y-1 rounded-xl border border-hairline bg-card p-4">
              <h2 className="font-semibold">Currently published</h2>
              <p lang="hi">{data.draft.publishedName}</p>
              <p lang="hi">{data.draft.publishedDescription}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="civic-button-secondary disabled:opacity-50"
              disabled={
                busy ||
                (!dirty && !data.draftNeedsRefresh) ||
                name.trim().length < 2 ||
                description.trim().length < 10
              }
              onClick={() => void update('save')}
            >
              Save draft
            </button>
            <button
              type="button"
              className="civic-button-secondary disabled:opacity-50"
              disabled={busy || dirty || data.draftNeedsRefresh || status !== 'DRAFT'}
              onClick={() => void update('submit')}
            >
              Send for review
            </button>
            <button
              type="button"
              className="civic-button-primary disabled:opacity-50"
              disabled={busy || dirty || data.draftNeedsRefresh || status !== 'NEEDS_REVIEW'}
              onClick={() => void update('publish')}
            >
              Publish reviewed translation
            </button>
          </div>
        </>
      )}
    </div>
  );
}
