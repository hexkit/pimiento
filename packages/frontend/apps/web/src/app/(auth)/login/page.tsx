import { type Metadata } from 'next';
import Link from 'next/link';

import { AuthPanel } from '../../../common/components/AuthPanel.tsx';
import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { readReturnPath } from '../../../sessions/calculations/readReturnPath.ts';
import { returnPathParameter } from '../../../sessions/data/returnPathParameter.ts';
import { SignInForm } from '../../../users/components/SignInForm.tsx';

export const metadata: Metadata = {
  title: 'Sign in',
};

export default async function LoginPage({
  searchParams,
}: PageProps<'/login'>): Promise<React.JSX.Element> {
  const { [returnPathParameter]: returnPath } = await searchParams;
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
      <SignInForm
        httpApiUrl={publicHttpApiUrl}
        returnPath={readReturnPath(returnPath)}
      />
    </AuthPanel>
  );
}
