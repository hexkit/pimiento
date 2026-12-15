import { type Metadata } from 'next';
import Link from 'next/link';

import { AuthPanel } from '../../../common/components/AuthPanel.tsx';
import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { SignInForm } from '../../../users/components/SignInForm.tsx';

export const metadata: Metadata = {
  title: 'Sign in',
};

export default async function LoginPage(): Promise<React.JSX.Element> {
  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();

  return (
    <AuthPanel
      description="Good to see you again. Sign in to continue shopping."
      footer={
        <>
          New to Pimiento?{' '}
          <Link
            className="font-semibold text-purple-700 hover:text-purple-900"
            href="/register"
          >
            Create an account
          </Link>
        </>
      }
      title="Sign in"
    >
      <SignInForm httpApiUrl={publicHttpApiUrl} />
    </AuthPanel>
  );
}
