import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminLoginCard } from '@/components/admin/AdminLoginCard';
import { getServerAdminSlug, readAdminSessionFromCookies } from '@/lib/admin-session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Editorial Console',
  robots: { index: false, follow: false, nocache: true },
};

export default async function HiddenAdminPortalPage({
  params,
}: {
  params: Promise<{ gate: string }>;
}) {
  const { gate } = await params;
  const expectedSlug = getServerAdminSlug();

  if (!expectedSlug || gate !== expectedSlug) {
    notFound();
  }

  const session = await readAdminSessionFromCookies();

  if (!session) {
    return <AdminLoginCard gate={gate} />;
  }

  return <AdminDashboard userEmail={session.user.email} />;
}
