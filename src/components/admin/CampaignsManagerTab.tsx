'use client';

import { useCallback, useEffect, useState } from 'react';
import { Megaphone, Pause, Play, Plus, Trash2 } from 'lucide-react';
import { ClientPagination } from '@/components/common/ClientPagination';
import { adminProxyFetch, type AdminCampaignItem } from './admin-types';

export function CampaignsManagerTab({ onChanged }: { onChanged: () => void }) {
  const [campaigns, setCampaigns] = useState<AdminCampaignItem[]>([]);
  const [page, setPage] = useState(1);
  const campaignPageSize = 10;
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [sponsorName, setSponsorName] = useState('');
  const [description, setDescription] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Explore resource');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [categoryTag, setCategoryTag] = useState('Test Series');
  const [targetCategory, setTargetCategory] = useState('');
  const [placement, setPlacement] = useState<AdminCampaignItem['placement']>('HOMEPAGE_SPONSORED');
  const [status, setStatus] = useState<AdminCampaignItem['status']>('ACTIVE');
  const [priority, setPriority] = useState('10');

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminProxyFetch<AdminCampaignItem[]>('campaigns');
      setCampaigns(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load campaigns');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await adminProxyFetch('campaigns', {
        method: 'POST',
        body: JSON.stringify({
          title,
          sponsorName,
          description,
          ctaLabel,
          destinationUrl,
          categoryTag,
          targetCategory: targetCategory || null,
          placement,
          status,
          priority: Number(priority || 0),
        }),
      });
      setTitle('');
      setSponsorName('');
      setDescription('');
      setDestinationUrl('');
      setShowForm(false);
      await loadCampaigns();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign');
    }
  };

  const handleToggleStatus = async (item: AdminCampaignItem) => {
    const nextStatus = item.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    await adminProxyFetch(`campaigns/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadCampaigns();
    onChanged();
  };

  const handleDelete = async (id: string) => {
    await adminProxyFetch(`campaigns/${id}`, { method: 'DELETE' });
    await loadCampaigns();
    onChanged();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline bg-card p-6">
        <div>
          <h2 className="text-base font-bold text-ink">Ads &amp; Sponsored Campaigns</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Active campaigns render in dedicated &ldquo;Sponsored&rdquo; slots and are strictly
            excluded from Exam Detail Official Portal Action buttons.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-ember px-4 text-xs font-semibold text-ink hover:bg-ember-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showForm ? 'Cancel' : 'New Ad Campaign'}</span>
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900"
        >
          {error}
        </div>
      ) : null}

      {showForm ? (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-2xl border border-hairline bg-card p-6 text-xs sm:grid-cols-2"
        >
          <div>
            <label className="block font-semibold text-ink-secondary">Campaign Headline *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. BPSC 72nd Prelims Test Series"
              className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            />
          </div>

          <div>
            <label className="block font-semibold text-ink-secondary">Sponsor / Advertiser *</label>
            <input
              required
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder="e.g. AvsarPath Study Partner"
              className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-ink-secondary">Description *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-control bg-subtle p-3 text-ink"
            />
          </div>

          <div>
            <label className="block font-semibold text-ink-secondary">Destination URL *</label>
            <input
              type="url"
              required
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            />
          </div>

          <div>
            <label className="block font-semibold text-ink-secondary">CTA Label</label>
            <input
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            />
          </div>

          <div>
            <label className="block font-semibold text-ink-secondary">Placement Slot</label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as AdminCampaignItem['placement'])}
              className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            >
              <option value="HOMEPAGE_SPONSORED">Homepage Sponsored Carousel</option>
              <option value="SEARCH_SIDEBAR">Search Results Sponsored Slot</option>
              <option value="CATEGORY_BANNER">Category Hub Banner</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold text-ink-secondary">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AdminCampaignItem['status'])}
                className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-2 text-ink"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="DRAFT">DRAFT</option>
                <option value="PAUSED">PAUSED</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-ink-secondary">Tag</label>
              <input
                value={categoryTag}
                onChange={(e) => setCategoryTag(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-2 text-ink"
              />
            </div>
            <div>
              <label className="block font-semibold text-ink-secondary">Priority</label>
              <input
                type="number"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-2 text-ink"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-ink-secondary">
              Target Category (Optional)
            </label>
            <input
              value={targetCategory}
              onChange={(e) => setTargetCategory(e.target.value)}
              placeholder="e.g. ssc, bihar, banking (leave empty for all)"
              className="mt-1 min-h-10 w-full rounded-lg border border-control bg-subtle px-3 text-ink"
            />
          </div>

          <div className="flex items-end justify-end">
            <button
              type="submit"
              className="min-h-10 rounded-xl bg-ember px-6 font-semibold text-ink hover:bg-ember-hover"
            >
              Save Campaign
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {loading ? (
          <p className="text-xs text-ink-muted">Loading campaigns...</p>
        ) : campaigns.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-card p-6 text-xs text-ink-secondary md:col-span-2">
            No ad campaigns configured yet. Click &ldquo;New Ad Campaign&rdquo; to publish a clearly
            labelled sponsored resource.
          </div>
        ) : (
          campaigns.slice((page - 1) * campaignPageSize, page * campaignPageSize).map((c) => (
            <article
              key={c.id}
              className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-5 text-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-raised px-2 py-0.5 text-[10px] font-semibold text-ink">
                    <Megaphone className="h-3 w-3 text-ember" aria-hidden="true" />
                    <span>{c.placement}</span>
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      c.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-900'
                        : 'bg-subtle text-ink-secondary'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-ink">{c.title}</h3>
                <p className="text-[11px] font-medium text-ink-muted">
                  Sponsor: {c.sponsorName} &middot; {c.categoryTag}
                </p>
                <p className="mt-2 text-ink-secondary">{c.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
                <span className="tabular-nums font-semibold text-ink">{c.clickCount} clicks</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-control bg-subtle px-2.5 py-1.5 font-semibold text-ink hover:bg-card"
                  >
                    {c.status === 'ACTIVE' ? (
                      <>
                        <Pause className="h-3 w-3" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>Activate</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    aria-label={`Delete ${c.title}`}
                    className="inline-flex items-center rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {campaigns.length > 0 ? (
        <ClientPagination
          page={page}
          totalPages={Math.max(1, Math.ceil(campaigns.length / campaignPageSize))}
          totalItems={campaigns.length}
          pageSize={campaignPageSize}
          itemLabel="campaigns"
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
