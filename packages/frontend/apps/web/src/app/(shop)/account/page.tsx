import { type User } from '@pimiento/backend-http';
import { type Metadata } from 'next';
import { redirect } from 'next/navigation';

import { canOpenAdministration } from '../../../admin/server/canOpenAdministration.ts';
import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { AccountOverview } from '../../../users/components/AccountOverview.tsx';
import { getCurrentUser } from '../../../users/server/getCurrentUser.ts';

export const metadata: Metadata = {
  title: 'My account',
};

export default async function AccountPage(): Promise<React.JSX.Element> {
  const user: User | undefined = await getCurrentUser();

  if (user === undefined) {
    redirect('/session-ended');
  }

  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();

  return (
    <AccountOverview
      canOpenAdministration={canOpenAdministration(user)}
      httpApiUrl={publicHttpApiUrl}
      user={user}
    />
  );
}
