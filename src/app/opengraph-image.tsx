import { ImageResponse } from 'next/og';
import { publicEnv } from '@/lib/env';

export const runtime = 'edge';
export const alt = `${publicEnv.NEXT_PUBLIC_APP_NAME} — Verified Sarkari Jobs & Govt Exams`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const appName = publicEnv.NEXT_PUBLIC_APP_NAME;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#FBF9F5',
        padding: '64px 72px',
        borderTop: '14px solid #E8622C',
        color: '#1F1B16',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '14px',
            backgroundColor: '#E8622C',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: 800,
          }}
        >
          A
        </div>
        <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>
          {appName}.com
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '980px' }}>
        <div
          style={{
            fontSize: '54px',
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
          }}
        >
          Verified Sarkari Jobs, Govt Exams, Admit Cards &amp; Results
        </div>
        <div style={{ fontSize: '26px', color: '#5A5248', lineHeight: 1.35 }}>
          100% source-traced notices with dates, fees, and direct official portal links across
          India.
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid #E6E0D6',
          paddingTop: '24px',
          fontSize: '22px',
          color: '#6E6459',
        }}
      >
        <span>Independent Public-Opportunity Directory</span>
        <span style={{ color: '#C44512', fontWeight: 700 }}>Official Source Links First</span>
      </div>
    </div>,
    { ...size },
  );
}
