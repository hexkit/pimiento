import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'auth.user.consumeOAuthNonce',
})
export class ConsumeOAuthNonceCommand {
  public readonly idToken: string;
  public readonly nonce: string;

  constructor(idToken: string, nonce: string) {
    this.idToken = idToken;
    this.nonce = nonce;
  }
}
