import { type Metadata } from 'next';
import Link from 'next/link';

import { AuthPanel } from '../../../common/components/AuthPanel.tsx';
import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { SignUpForm } from '../../../users/components/SignUpForm.tsx';

export const metadata: Metadata = {
  title: 'Create an account',
};

export default async function RegisterPage(): Promise<React.JSX.Element> {
  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();

  return (
    <AuthPanel
      description="It takes a minute. We will email you a link to confirm your address."
      footer={
        <>
          Already have an account?{' '}
          <Link
            className="font-semibold text-purple-700 hover:text-purple-900"
            href="/login"
          >
            Sign in
          </Link>
        </>
      }
      title="Create your account"
    >
      <SignUpForm httpApiUrl={publicHttpApiUrl} />
    </AuthPanel>
  );
}
