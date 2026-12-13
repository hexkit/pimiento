import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AuthenticateWithOAuthCommandHandler } from '../../../application/handlers/AuthenticateWithOAuthCommandHandler.js';
import { AuthenticateWithPasswordQueryHandler } from '../../../application/handlers/AuthenticateWithPasswordQueryHandler.js';
import { CreateUserWithOAuthIdentityCommandHandler } from '../../../application/handlers/CreateUserWithOAuthIdentityCommandHandler.js';
import { CreateUserWithPasswordCommandHandler } from '../../../application/handlers/CreateUserWithPasswordCommandHandler.js';
import { LinkOAuthIdentityCommandHandler } from '../../../application/handlers/LinkOAuthIdentityCommandHandler.js';
import { SetUserPasswordCommandHandler } from '../../../application/handlers/SetUserPasswordCommandHandler.js';
import { UserFindByOAuthIdentityQueryHandler } from '../../../application/handlers/UserFindByOAuthIdentityQueryHandler.js';
import { UserFindQueryHandler } from '../../../application/handlers/UserFindQueryHandler.js';
import { oauthIdTokenOutputPortIdentifier } from '../../../application/ports/OAuthIdTokenOutputPort.js';
import { passwordHasherOutputPortIdentifier } from '../../../application/ports/PasswordHasherOutputPort.js';
import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';
import { userPersistenceOutputPortIdentifier } from '../../../application/ports/UserPersistenceOutputPort.js';
import { IdTokenClaimsReader } from '../../../application/services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { OAuthProviderHttpClient } from '../../http/services/OAuthProviderHttpClient.js';
import { OAuthIdTokenJoseAdapter } from '../../jose/adapters/OAuthIdTokenJoseAdapter.js';
import { PasswordHasherNodeAdapter } from '../../node/adapters/PasswordHasherNodeAdapter.js';
import { UserPersistencePrismaAdapter } from '../../prisma/adapters/UserPersistencePrismaAdapter.js';
import { OAuthProviderRedisCache } from '../../redis/services/OAuthProviderRedisCache.js';

export class UserContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(AuthenticateWithOAuthCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(AuthenticateWithPasswordQueryHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(CreateUserWithOAuthIdentityCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(CreateUserWithPasswordCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(LinkOAuthIdentityCommandHandler).toSelf().inSingletonScope();

      options.bind(SetUserPasswordCommandHandler).toSelf().inSingletonScope();

      options
        .bind(UserFindByOAuthIdentityQueryHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(UserFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UserManagementInputPort).toSelf().inSingletonScope();

      options.bind(UuidV4Generator).toSelf().inSingletonScope();

      options.bind(IdTokenClaimsReader).toSelf().inSingletonScope();

      options.bind(OAuthProviderHttpClient).toSelf().inSingletonScope();

      options.bind(OAuthProviderRedisCache).toSelf().inSingletonScope();

      options
        .bind(userPersistenceOutputPortIdentifier)
        .to(UserPersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(passwordHasherOutputPortIdentifier)
        .to(PasswordHasherNodeAdapter)
        .inSingletonScope();

      options
        .bind(oauthIdTokenOutputPortIdentifier)
        .to(OAuthIdTokenJoseAdapter)
        .inSingletonScope();
    });
  }
}
