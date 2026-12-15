import { type Metadata } from 'next';
import Link from 'next/link';

import { AuthPanel } from '../../../common/components/AuthPanel.tsx';
import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { isSelfServiceTokenWellFormed } from '../../../users/calculations/isSelfServiceTokenWellFormed.ts';
import { PasswordResetForm } from '../../../users/components/PasswordResetForm.tsx';
import { PasswordResetRequest } from '../../../users/components/PasswordResetRequest.tsx';

export const metadata: Metadata = {
  title: 'Reset your password',
};

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<'/reset-password'>): Promise<React.JSX.Element> {
  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();
  const { token } = await searchParams;

  if (!isSelfServiceTokenWellFormed(token)) {
    return (
      <AuthPanel
        description="Enter the email you shop with and we will send you a link to choose a new password."
        footer={
          <>
            Remembered it?{' '}
            <Link
              className="font-semibold text-purple-700 hover:text-purple-900"
              href="/login"
            >
              Sign in
            </Link>
          </>
        }
        title="Reset your password"
      >
        <PasswordResetRequest httpApiUrl={publicHttpApiUrl} />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      description="Choose a new password for your Pimiento account."
      title="Choose a new password"
    >
      <PasswordResetForm httpApiUrl={publicHttpApiUrl} token={token} />
    </AuthPanel>
  );
}
