import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../ports/OAuthIdTokenOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@CommandHandler({
  command: LinkOAuthIdentityCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class LinkOAuthIdentityCommandHandler {
  constructor(
    @inject(oauthIdTokenOutputPortIdentifier)
    private readonly oauthIdTokenOutputPort: OAuthIdTokenOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(command: LinkOAuthIdentityCommand): Promise<void> {
    const claims: OAuthIdTokenClaims = await this.oauthIdTokenOutputPort.verify(
      command.idToken,
    );

    await this.userPersistenceOutputPort.linkOAuthIdentity(command.userId, {
      id: command.identityId,
      issuer: claims.issuer,
      subject: claims.subject,
    });
  }
}
