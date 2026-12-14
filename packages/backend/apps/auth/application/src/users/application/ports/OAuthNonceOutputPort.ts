import { type ServiceIdentifier } from 'inversify';

export const oauthNonceOutputPortIdentifier: ServiceIdentifier<OAuthNonceOutputPort> =
  Symbol.for('auth.OAuthNonceOutputPort');

export interface OAuthNonceOutputPort {
  consume(issuer: string, nonce: string, expiresAt: number): Promise<boolean>;
}
