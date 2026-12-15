import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AccessTokenFindQueryHandler } from '../../../application/handlers/AccessTokenFindQueryHandler.js';
import { IssueAccessTokenCommandHandler } from '../../../application/handlers/IssueAccessTokenCommandHandler.js';
import { RevokeAccessTokenCommandHandler } from '../../../application/handlers/RevokeAccessTokenCommandHandler.js';
import { AccessTokenInputPort } from '../../../application/ports/AccessTokenInputPort.js';
import { accessTokenPersistenceOutputPortIdentifier } from '../../../application/ports/AccessTokenPersistenceOutputPort.js';
import { AccessTokenGenerator } from '../../../application/services/AccessTokenGenerator.js';
import { AccessTokenRedisAdapter } from '../../redis/adapters/AccessTokenRedisAdapter.js';

export class AccessTokenContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AccessTokenFindQueryHandler).toSelf().inSingletonScope();

      options.bind(IssueAccessTokenCommandHandler).toSelf().inSingletonScope();

      options.bind(RevokeAccessTokenCommandHandler).toSelf().inSingletonScope();

      options.bind(AccessTokenInputPort).toSelf().inSingletonScope();

      options.bind(AccessTokenGenerator).toSelf().inSingletonScope();

      options
        .bind(accessTokenPersistenceOutputPortIdentifier)
        .to(AccessTokenRedisAdapter)
        .inSingletonScope();
    });
  }
}
