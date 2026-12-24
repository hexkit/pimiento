import { type Metadata } from 'next';

import { AdminOverview } from '../../../admin/components/AdminOverview.tsx';
import { adminSections } from '../../../admin/data/adminSections.ts';
import { requireAdminUser } from '../../../users/server/requireAdminUser.ts';

export const metadata: Metadata = {
  title: 'Administration',
};

export default async function AdminPage(): Promise<React.JSX.Element> {
  await requireAdminUser();

  return <AdminOverview sections={adminSections} />;
}
