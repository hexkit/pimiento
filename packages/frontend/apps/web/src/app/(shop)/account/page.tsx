import { type Metadata } from 'next';
import { redirect } from 'next/navigation';

import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { type Session } from '../../../sessions/models/Session.ts';
import { getCurrentSession } from '../../../sessions/server/getCurrentSession.ts';
import { AccountOverview } from '../../../users/components/AccountOverview.tsx';

export const metadata: Metadata = {
  title: 'My account',
};

export default async function AccountPage(): Promise<React.JSX.Element> {
  const session: Session | undefined = await getCurrentSession();

  if (session === undefined) {
    redirect('/login');
  }

  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();

  return <AccountOverview httpApiUrl={publicHttpApiUrl} user={session.user} />;
}
