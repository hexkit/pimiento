import { type User } from '@pimiento/backend-http';
import { type Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { AdminOverview } from '../../../admin/components/AdminOverview.tsx';
import { adminSections } from '../../../admin/data/adminSections.ts';
import { getCurrentUser } from '../../../users/server/getCurrentUser.ts';

export const metadata: Metadata = {
  title: 'Administration',
};

export default async function AdminPage(): Promise<React.JSX.Element> {
  const user: User | undefined = await getCurrentUser();

  if (user === undefined) {
    redirect('/session-ended');
  }

  if (!user.roles.includes('admin')) {
    notFound();
  }

  return <AdminOverview sections={adminSections} />;
}
