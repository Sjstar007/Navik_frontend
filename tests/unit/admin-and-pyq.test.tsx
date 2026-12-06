import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PreviousYearPapersSection } from '@/components/opportunities/PreviousYearPapersSection';
import { sealAdminSession, unsealAdminSession } from '@/lib/admin-session';

describe('Previous Years Papers & Admin Session Security', () => {
  it('renders Previous Years Papers with official PDF links', () => {
    render(
      <PreviousYearPapersSection
        examTitle="BPSC 71st CCE"
        papers={[
          {
            id: 'p1',
            year: 2023,
            title: '68th CCE GS',
            paperUrl: 'https://bpsc.bihar.gov.in/paper-68.pdf',
            sourceTitle: 'BPSC Archive',
            confidenceStatus: 'VERIFIED',
          },
        ]}
      />,
    );

    expect(
      screen.getByRole('heading', { name: /Previous Years' Question Papers/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('2023')).toBeInTheDocument();
    expect(screen.getByText('68th CCE GS')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /Open Paper PDF/i });
    expect(link).toHaveAttribute('href', 'https://bpsc.bihar.gov.in/paper-68.pdf');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders clean empty state when no previous year papers exist', () => {
    render(<PreviousYearPapersSection examTitle="MHT-CET 2026" papers={[]} />);
    expect(screen.getByText(/0 papers/i)).toBeInTheDocument();
    expect(
      screen.getByText(/No previous years' question papers have been linked/i),
    ).toBeInTheDocument();
  });

  it('seals and unseals HttpOnly admin cookies with tamper detection', () => {
    const sealed = sealAdminSession({
      token: 'jwt-abc',
      user: { id: 'u1', email: 'admin@navik.local', role: 'ADMIN' },
    });

    const parsed = unsealAdminSession(sealed);
    expect(parsed?.user.email).toBe('admin@navik.local');
    expect(parsed?.token).toBe('jwt-abc');

    expect(unsealAdminSession(`${sealed}tampered`)).toBeNull();
    expect(unsealAdminSession(undefined)).toBeNull();
  });
});
