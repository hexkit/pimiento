import { type Metadata } from 'next';

import { AdminOverview } from '../../../admin/components/AdminOverview.tsx';
import { adminSectionsByRole } from '../../../admin/data/adminSectionsByRole.ts';
import { type AdministrationRole } from '../../../admin/models/AdministrationRole.ts';
import { requireAdministrationRole } from '../../../admin/server/requireAdministrationRole.ts';

export const metadata: Metadata = {
  title: 'Administration',
};

export default async function AdminPage(): Promise<React.JSX.Element> {
  const role: AdministrationRole = await requireAdministrationRole();

  return <AdminOverview sections={adminSectionsByRole[role]} />;
}
