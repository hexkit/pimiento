import { type ServiceIdentifier } from 'inversify';

import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';

export const oauthIdTokenOutputPortIdentifier: ServiceIdentifier<OAuthIdTokenOutputPort> =
  Symbol.for('auth.OAuthIdTokenOutputPort');

export interface OAuthIdTokenOutputPort {
  verify(idToken: string): Promise<OAuthIdTokenClaims>;
}
