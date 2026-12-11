import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExamsManagerTab } from '@/components/admin/ExamsManagerTab';
import { ImportSpreadsheetTab } from '@/components/admin/ImportSpreadsheetTab';
import { ClientPagination } from '@/components/common/ClientPagination';
import { Pagination } from '@/components/common/Pagination';
import { PreviousYearPapersSection } from '@/components/opportunities/PreviousYearPapersSection';
import { sealAdminSession, unsealAdminSession } from '@/lib/admin-session';

describe('Previous Years Papers & Admin Session Security', () => {
  it('switches the template and importer by upload language', () => {
    render(<ImportSpreadsheetTab onCommitted={() => {}} />);
    const selector = screen.getByRole('combobox', { name: 'Upload language' });
    expect(screen.getByRole('link', { name: 'Download CSV Template' })).toHaveAttribute(
      'href',
      '/api/admin/proxy/import/template.csv',
    );

    fireEvent.change(selector, { target: { value: 'hi' } });
    expect(screen.getByRole('link', { name: 'Download Hindi CSV template' })).toHaveAttribute(
      'href',
      '/api/admin/proxy/opportunity-translations/import/template.csv',
    );
    expect(screen.queryByRole('checkbox', { name: /Auto-publish/ })).not.toBeInTheDocument();

    fireEvent.change(selector, { target: { value: 'en' } });
    expect(screen.getByRole('button', { name: /Run Dry-Run Preview/ })).toBeInTheDocument();
  });

  it('requires a fresh import preview after editing input or changing auto-publish', async () => {
    const preview = { data: { summary: { total: 1, create: 1, update: 0, error: 0 }, rows: [] } };
    const fetchMock = vi.fn().mockImplementation(async () => Response.json(preview));
    vi.stubGlobal('fetch', fetchMock);
    try {
      render(<ImportSpreadsheetTab onCommitted={() => {}} />);
      const input = screen.getByRole('textbox');
      const previewButton = screen.getByRole('button', { name: /Run Dry-Run Preview/ });
      fireEvent.change(input, { target: { value: 'title\nOriginal' } });
      fireEvent.click(previewButton);
      await screen.findByRole('button', { name: /Confirm & Import/ });

      fireEvent.change(input, { target: { value: 'title\nChanged' } });
      expect(screen.queryByRole('button', { name: /Confirm & Import/ })).not.toBeInTheDocument();

      fireEvent.click(previewButton);
      await screen.findByRole('button', { name: /Confirm & Import/ });
      fireEvent.click(screen.getByRole('checkbox', { name: /Auto-publish/ }));
      expect(screen.queryByRole('button', { name: /Confirm & Import/ })).not.toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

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

  it('disables Next accurately on exact pageSize multiples and avoids out-of-range trap in Pagination', () => {
    const onPageChange = vi.fn();
    render(
      <ClientPagination
        page={2}
        totalPages={2}
        totalItems={40}
        pageSize={20}
        itemLabel="exams"
        onPageChange={onPageChange}
      />,
    );

    expect(screen.getByText(/21–40/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Next$/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /^Prev$/i }));
    expect(onPageChange).toHaveBeenCalledWith(1);

    // Public Pagination still renders Previous back to page 1 when user lands on out-of-range ?page=3
    render(<Pagination basePath="/updates" searchParams={{ q: 'bpsc' }} page={3} totalPages={1} />);
    const prevLink = screen.getByRole('link', { name: /^Previous$/i });
    expect(prevLink).toHaveAttribute('href', '/updates?q=bpsc');
  });

  it('paginates Review Queue in ExamsManagerTab and stops at final page even when 20 rows returned', async () => {
    const makeRow = (n: number) => ({
      id: `id-${n}`,
      externalId: `EX-${n}`,
      slug: `ex-${n}`,
      title: `Exam ${n}`,
      category: 'exams',
      opportunityType: 'EXAM',
      region: 'Bihar',
      authorityId: 'auth-1',
      authorityName: 'BPSC',
      authorityShortName: 'BPSC',
      publicationStatus: 'NEEDS_REVIEW',
      lifecycleStatus: 'NOTIFIED',
      confidenceStatus: 'NEEDS_REVIEW',
      feeSummary: 'Rs 600',
      applicationCloseAt: null,
      humanVerifiedAt: null,
      updatedAt: '2026-12-06T00:00:00.000Z',
      papersCount: 0,
      eventsCount: 0,
      corrigendaCount: 0,
    });

    Element.prototype.scrollIntoView = vi.fn();

    const fetchMock = vi.fn().mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      const isPage2 = url.includes('page=2');
      const items = isPage2
        ? Array.from({ length: 20 }, (_, i) => makeRow(i + 21))
        : Array.from({ length: 20 }, (_, i) => makeRow(i + 1));
      const payload = {
        data: {
          items,
          total: 40,
          page: isPage2 ? 2 : 1,
          pageSize: 20,
          totalPages: 2,
        },
      };
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(payload),
        json: async () => payload,
      } as unknown as Response;
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ExamsManagerTab authorities={[]} onChanged={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Exam 1')).toBeInTheDocument();
    });

    const nextBtn = screen.getByRole('button', { name: /^Next$/i });
    expect(nextBtn).toBeEnabled();
    fireEvent.click(nextBtn);

    await waitFor(() => {
      expect(screen.getByText('Exam 21')).toBeInTheDocument();
    });

    // Page 2 has 20 items (exact multiple of 20), yet Next MUST be disabled because totalPages = 2
    expect(screen.getByRole('button', { name: /^Next$/i })).toBeDisabled();
    vi.unstubAllGlobals();
  });

  it('supports Shift+Click multi-select, Bulk Edit modal, and Delete confirmation in Review Queue', async () => {
    const rows = [
      {
        id: '11111111-1111-4111-8111-111111111111',
        externalId: 'EX-1',
        slug: 'ex-1',
        title: 'Review Exam 1',
        category: 'exams',
        opportunityType: 'EXAM',
        region: 'Bihar',
        authorityId: 'auth-1',
        authorityName: 'BPSC',
        authorityShortName: 'BPSC',
        publicationStatus: 'NEEDS_REVIEW',
        lifecycleStatus: 'NOTIFIED',
        confidenceStatus: 'NEEDS_REVIEW',
        feeSummary: null,
        applicationCloseAt: null,
        humanVerifiedAt: null,
        updatedAt: '2026-12-06T00:00:00.000Z',
        papersCount: 0,
        eventsCount: 0,
        corrigendaCount: 0,
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        externalId: 'EX-2',
        slug: 'ex-2',
        title: 'Review Exam 2',
        category: 'exams',
        opportunityType: 'EXAM',
        region: 'Bihar',
        authorityId: 'auth-1',
        authorityName: 'BPSC',
        authorityShortName: 'BPSC',
        publicationStatus: 'NEEDS_REVIEW',
        lifecycleStatus: 'NOTIFIED',
        confidenceStatus: 'NEEDS_REVIEW',
        feeSummary: null,
        applicationCloseAt: null,
        humanVerifiedAt: null,
        updatedAt: '2026-12-06T00:00:00.000Z',
        papersCount: 0,
        eventsCount: 0,
        corrigendaCount: 0,
      },
      {
        id: '33333333-3333-4333-8333-333333333333',
        externalId: 'EX-3',
        slug: 'ex-3',
        title: 'Review Exam 3',
        category: 'exams',
        opportunityType: 'EXAM',
        region: 'Bihar',
        authorityId: 'auth-1',
        authorityName: 'BPSC',
        authorityShortName: 'BPSC',
        publicationStatus: 'NEEDS_REVIEW',
        lifecycleStatus: 'NOTIFIED',
        confidenceStatus: 'NEEDS_REVIEW',
        feeSummary: null,
        applicationCloseAt: null,
        humanVerifiedAt: null,
        updatedAt: '2026-12-06T00:00:00.000Z',
        papersCount: 0,
        eventsCount: 0,
        corrigendaCount: 0,
      },
    ];

    const fetchMock = vi
      .fn()
      .mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('opportunities/bulk-update')) {
          const body = JSON.parse(String(init?.body ?? '{}'));
          expect(body.ids).toHaveLength(3);
          expect(body.fields).toEqual({ feeSummary: 'Rs 600' });
          const payload = { data: { updatedCount: 3, updatedIds: body.ids, skipped: [] } };
          return { ok: true, status: 200, text: async () => JSON.stringify(payload) } as Response;
        }
        if (init?.method === 'DELETE') {
          const payload = {
            data: { deleted: true, id: rows[0]!.id, title: rows[0]!.title },
          };
          return { ok: true, status: 200, text: async () => JSON.stringify(payload) } as Response;
        }
        const listPayload = {
          data: { items: rows, total: 3, page: 1, pageSize: 20, totalPages: 1 },
        };
        return { ok: true, status: 200, text: async () => JSON.stringify(listPayload) } as Response;
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<ExamsManagerTab authorities={[]} onChanged={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Review Exam 1')).toBeInTheDocument();
    });

    // Shift+Click range select from row 1 to row 3
    fireEvent.click(screen.getByLabelText('Select Review Exam 1'));
    fireEvent.click(screen.getByLabelText('Select Review Exam 3'), { shiftKey: true });

    expect(screen.getByText('3 selected')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete Selected \(3\)/i })).toBeInTheDocument();

    // Open Bulk Edit Modal, enable Fee Summary, apply
    fireEvent.click(screen.getByRole('button', { name: /Bulk Edit \(3\)/i }));
    expect(screen.getByRole('heading', { name: /Bulk Edit 3 Selected Exam/i })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Update Application Fee Summary/i));
    fireEvent.change(screen.getByLabelText('Bulk Fee Summary'), {
      target: { value: 'Rs 600' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Apply Changes to 3 Exam/i }));

    await waitFor(() => {
      expect(screen.getByText(/Bulk updated 3 exam\(s\)\./i)).toBeInTheDocument();
    });

    // Direct single Delete button with confirmation modal
    fireEvent.click(screen.getByRole('button', { name: 'Delete Review Exam 1' }));
    expect(screen.getByRole('heading', { name: /Delete Exam Record\?/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Delete Permanently/i }));

    await waitFor(() => {
      expect(screen.getByText(/Deleted "Review Exam 1"\./i)).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });
});
