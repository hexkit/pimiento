import { type Metadata } from 'next';

import { AuthPanel } from '../../../common/components/AuthPanel.tsx';
import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { isSelfServiceTokenWellFormed } from '../../../users/calculations/isSelfServiceTokenWellFormed.ts';
import { EmailVerification } from '../../../users/components/EmailVerification.tsx';
import { VerificationEmailRequest } from '../../../users/components/VerificationEmailRequest.tsx';

export const metadata: Metadata = {
  title: 'Confirm your email',
};

export default async function VerifyEmailPage({
  searchParams,
}: PageProps<'/verify-email'>): Promise<React.JSX.Element> {
  const { publicHttpApiUrl }: WebEnvironment = await readWebEnvironment();
  const { token } = await searchParams;

  if (!isSelfServiceTokenWellFormed(token)) {
    return (
      <AuthPanel
        description="This confirmation link is incomplete. Enter your email and we will send you a new one."
        title="Confirm your email"
      >
        <VerificationEmailRequest httpApiUrl={publicHttpApiUrl} />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      description="Confirming the email address of your Pimiento account."
      title="Confirm your email"
    >
      <EmailVerification httpApiUrl={publicHttpApiUrl} token={token} />
    </AuthPanel>
  );
}
