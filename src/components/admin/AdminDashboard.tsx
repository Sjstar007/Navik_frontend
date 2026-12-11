'use client';

import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BookOpenCheck,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  LayoutDashboard,
  Languages,
  LogOut,
  Megaphone,
  Menu,
  Plus,
  Tags,
  X,
} from 'lucide-react';
import { adminProxyFetch, type AdminAuthorityOption, type AdminOverviewStats } from './admin-types';
import { AuthorityTranslationsTab } from './AuthorityTranslationsTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { CampaignsManagerTab } from './CampaignsManagerTab';
import { ExamsManagerTab } from './ExamsManagerTab';
import { ImportSpreadsheetTab } from './ImportSpreadsheetTab';
import { OpsToolsTab } from './OpsToolsTab';
import { TaxonomyTab } from './TaxonomyTab';

interface AdminDashboardProps {
  userEmail: string;
}

type DashboardSection =
  | 'overview'
  | 'exams'
  | 'queue'
  | 'import'
  | 'taxonomy'
  | 'translations'
  | 'campaigns'
  | 'reports'
  | 'health';

interface NavGroup {
  label: string;
  items: Array<{
    id: DashboardSection;
    label: string;
    icon: ReactNode;
    badge?: number | string;
    highlightBadge?: boolean;
  }>;
}

const SECTION_META: Record<DashboardSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'Editorial Overview',
    subtitle: 'Live database metrics, verification queue spotlight, and recent actions.',
  },
  exams: {
    title: 'Published Exams, Fees & PYQs',
    subtitle: 'Edit verified exam listings, fee tables, timeline dates, and question booklets.',
  },
  queue: {
    title: 'Verification Review Queue',
    subtitle: 'Audit unverified notices, confirm official URLs & fees, and bulk publish.',
  },
  import: {
    title: 'CSV & Excel Importer',
    subtitle: 'Dry-run diff and bulk import exams + PYQs from spreadsheets.',
  },
  taxonomy: {
    title: 'Categories & Subcategories',
    subtitle: 'Browse exam families, individual exams, and audit coverage.',
  },
  translations: {
    title: 'Hindi Authority Translations',
    subtitle: 'Review Hindi names and descriptions alongside the English source.',
  },
  campaigns: {
    title: 'Ads & Sponsored Campaigns',
    subtitle: 'Schedule labelled partner resources safely separated from official portals.',
  },
  reports: {
    title: 'User Correction Reports',
    subtitle: 'Triage user-reported notice corrections and edit linked exams.',
  },
  health: {
    title: 'Portal Health & Audit Log',
    subtitle: 'Check live HTTP responsiveness of official authority sources and audit history.',
  },
};

export function AdminDashboard({ userEmail }: AdminDashboardProps) {
  const router = useRouter();
  const [section, setSection] = useState<DashboardSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [authorities, setAuthorities] = useState<AdminAuthorityOption[]>([]);
  const [jumpExamId, setJumpExamId] = useState<string | null>(null);
  const [createSignal, setCreateSignal] = useState(0);

  const loadHeaderData = useCallback(async () => {
    try {
      const [overview, auths] = await Promise.all([
        adminProxyFetch<AdminOverviewStats>('overview'),
        adminProxyFetch<AdminAuthorityOption[]>('authorities'),
      ]);
      setStats(overview);
      setAuthorities(auths);
    } catch {
      // Session expiry handled when child route attempts fetch
    }
  }, []);

  useEffect(() => {
    void loadHeaderData();
  }, [loadHeaderData]);

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.refresh();
  };

  const handleJumpToExam = (opportunityId: string) => {
    setJumpExamId(opportunityId);
    setSection('exams');
  };

  const handleCreateExam = () => {
    setJumpExamId(null);
    setSection('exams');
    setCreateSignal((c) => c + 1);
  };

  const navGroups: NavGroup[] = [
    {
      label: 'Workspace',
      items: [
        {
          id: 'overview',
          label: 'Overview',
          icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
        },
      ],
    },
    {
      label: 'Content & Data',
      items: [
        {
          id: 'queue',
          label: 'Review Queue',
          icon: <ClipboardList className="h-4 w-4" aria-hidden="true" />,
          badge: stats?.needsReviewCount,
          highlightBadge: true,
        },
        {
          id: 'exams',
          label: 'Published Exams',
          icon: <BookOpenCheck className="h-4 w-4" aria-hidden="true" />,
          badge: stats?.publishedCount,
        },
        {
          id: 'taxonomy',
          label: 'Taxonomy',
          icon: <Tags className="h-4 w-4" aria-hidden="true" />,
        },
        {
          id: 'translations',
          label: 'Hindi Translations',
          icon: <Languages className="h-4 w-4" aria-hidden="true" />,
        },
        {
          id: 'import',
          label: 'CSV / Excel Import',
          icon: <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />,
        },
      ],
    },
    {
      label: 'Growth & Operations',
      items: [
        {
          id: 'campaigns',
          label: 'Ads & Campaigns',
          icon: <Megaphone className="h-4 w-4" aria-hidden="true" />,
          badge: stats?.activeCampaignsCount,
        },
        {
          id: 'reports',
          label: 'Correction Reports',
          icon: <Inbox className="h-4 w-4" aria-hidden="true" />,
          badge: stats?.openReportsCount,
          highlightBadge: Boolean(stats && stats.openReportsCount > 0),
        },
        {
          id: 'health',
          label: 'Link Health & Audit',
          icon: <Activity className="h-4 w-4" aria-hidden="true" />,
        },
      ],
    },
  ];

  const selectSection = (next: DashboardSection) => {
    setSection(next);
    setMobileMenuOpen(false);
  };

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between bg-sidebar">
      <div>
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/avsarpath.png"
              alt="AvsarPath"
              width={92}
              height={36}
              className="h-7 w-auto shrink-0 object-contain"
            />
            <div className="leading-none">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Admin Studio
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-control bg-card text-ink lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin dashboard navigation" className="space-y-6 px-3 py-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                {group.label}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const isActive = section === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => selectSection(item.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-card font-semibold text-ink shadow-2xs ring-1 ring-black/8'
                            : 'font-medium text-ink-secondary hover:bg-card/60 hover:text-ink'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className={isActive ? 'text-ember' : 'text-ink-muted'}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== undefined ? (
                          <span
                            className={`tabular-nums rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              item.highlightBadge
                                ? 'bg-[#FDECE4] text-ink'
                                : 'bg-raised text-ink-secondary'
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-hairline p-4 text-xs">
        <div className="rounded-xl border border-hairline bg-card/80 px-3 py-2.5">
          <p className="truncate font-semibold text-ink">{userEmail}</p>
          <p className="text-[10px] font-medium uppercase tracking-wide text-ink-muted">
            Verified Administrator
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-xl border border-control bg-card px-2.5 font-medium text-ink-secondary hover:text-ink"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-9 items-center justify-center gap-1 rounded-xl border border-control bg-card px-3 font-semibold text-ink hover:bg-subtle"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  const activeMeta = SECTION_META[section];

  return (
    <div className="flex min-h-screen w-full bg-canvas">
      {/* Desktop Fixed Sidebar (heydamir/unslop Warm Deepest Surface #F5EBDC) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-hairline lg:block">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-hairline shadow-2xl">
            {renderSidebarBody()}
          </aside>
        </div>
      ) : null}

      {/* Main Fluid Dashboard Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Command Topbar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-card/95 px-4 py-3 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open console sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-control bg-subtle text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div>
              <h1
                id="main-heading"
                tabIndex={-1}
                className="text-base font-bold text-ink sm:text-lg"
              >
                {activeMeta.title}
              </h1>
              <p className="hidden text-xs text-ink-muted sm:block">{activeMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectSection('import')}
              className="hidden min-h-9 items-center gap-1.5 rounded-xl border border-control bg-subtle px-3 text-xs font-semibold text-ink hover:bg-card sm:inline-flex"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
              <span>Import CSV</span>
            </button>
            <button
              type="button"
              onClick={handleCreateExam}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-ember px-3.5 text-xs font-semibold text-ink hover:bg-ember-hover"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Exam</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <div className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {section === 'overview' ? (
            <AdminOverviewTab
              stats={stats}
              onNavigate={(next) => selectSection(next)}
              onEditExam={handleJumpToExam}
              onOpenNewExam={handleCreateExam}
            />
          ) : section === 'exams' || section === 'queue' ? (
            <ExamsManagerTab
              key={section === 'queue' ? 'queue' : 'exams'}
              authorities={authorities}
              initialEditId={jumpExamId}
              initialStatus={section === 'queue' ? 'NEEDS_REVIEW' : 'PUBLISHED'}
              createSignal={createSignal}
              onChanged={() => void loadHeaderData()}
            />
          ) : section === 'taxonomy' ? (
            <TaxonomyTab />
          ) : section === 'translations' ? (
            <AuthorityTranslationsTab authorities={authorities} />
          ) : section === 'import' ? (
            <ImportSpreadsheetTab onCommitted={() => void loadHeaderData()} />
          ) : section === 'campaigns' ? (
            <CampaignsManagerTab onChanged={() => void loadHeaderData()} />
          ) : (
            <OpsToolsTab onJumpToExam={handleJumpToExam} onChanged={() => void loadHeaderData()} />
          )}
        </div>
      </div>
    </div>
  );
}
