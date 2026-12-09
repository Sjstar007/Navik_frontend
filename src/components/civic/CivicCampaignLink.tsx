'use client';

import { publicEnv } from '@/lib/env';
import type { PublicCampaignDto } from '@/types/opportunity';

export function CivicCampaignLink({ campaign }: { campaign: PublicCampaignDto }) {
  const { id, destinationUrl, ctaLabel } = campaign;
  const external = /^https?:\/\//i.test(destinationUrl);
  const href = external || /^\/(?![\\/])/.test(destinationUrl) ? destinationUrl : '/contact';

  function recordClick() {
    const url = `${publicEnv.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, '')}/campaigns/${encodeURIComponent(id)}/click`;
    if (!navigator.sendBeacon?.(url, '')) {
      void fetch(url, { method: 'POST', keepalive: true }).catch(() => undefined);
    }
  }

  return (
    <a
      className="civic-button-primary"
      href={href}
      rel={external ? 'sponsored noopener noreferrer' : undefined}
      target={external ? '_blank' : undefined}
      onClick={recordClick}
    >
      {ctaLabel}
    </a>
  );
}
