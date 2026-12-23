import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { EmailVerificationMailBuilder } from '../../../application/builders/EmailVerificationMailBuilder.js';
import { PasswordResetMailBuilder } from '../../../application/builders/PasswordResetMailBuilder.js';
import { AuthenticateWithOAuthCommandHandler } from '../../../application/handlers/AuthenticateWithOAuthCommandHandler.js';
import { AuthenticateWithPasswordQueryHandler } from '../../../application/handlers/AuthenticateWithPasswordQueryHandler.js';
import { ConsumeOAuthNonceCommandHandler } from '../../../application/handlers/ConsumeOAuthNonceCommandHandler.js';
import { ConsumeSelfServiceAttemptCommandHandler } from '../../../application/handlers/ConsumeSelfServiceAttemptCommandHandler.js';
import { CreateUserWithOAuthIdentityCommandHandler } from '../../../application/handlers/CreateUserWithOAuthIdentityCommandHandler.js';
import { CreateUserWithPasswordCommandHandler } from '../../../application/handlers/CreateUserWithPasswordCommandHandler.js';
import { DeleteManyUsersCommandHandler } from '../../../application/handlers/DeleteManyUsersCommandHandler.js';
import { IssueEmailVerificationCommandHandler } from '../../../application/handlers/IssueEmailVerificationCommandHandler.js';
import { IssuePasswordResetCommandHandler } from '../../../application/handlers/IssuePasswordResetCommandHandler.js';
import { LinkOAuthIdentityCommandHandler } from '../../../application/handlers/LinkOAuthIdentityCommandHandler.js';
import { ResetPasswordCommandHandler } from '../../../application/handlers/ResetPasswordCommandHandler.js';
import { SetUserPasswordCommandHandler } from '../../../application/handlers/SetUserPasswordCommandHandler.js';
import { UserFindQueryHandler } from '../../../application/handlers/UserFindQueryHandler.js';
import { VerifyEmailCommandHandler } from '../../../application/handlers/VerifyEmailCommandHandler.js';
import { oauthIdTokenOutputPortIdentifier } from '../../../application/ports/OAuthIdTokenOutputPort.js';
import { oauthNonceOutputPortIdentifier } from '../../../application/ports/OAuthNonceOutputPort.js';
import { passwordCredentialPersistenceOutputPortIdentifier } from '../../../application/ports/PasswordCredentialPersistenceOutputPort.js';
import { passwordHasherOutputPortIdentifier } from '../../../application/ports/PasswordHasherOutputPort.js';
import { selfServiceAttemptOutputPortIdentifier } from '../../../application/ports/SelfServiceAttemptOutputPort.js';
import { userEventOutputPortIdentifier } from '../../../application/ports/UserEventOutputPort.js';
import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';
import { userPersistenceOutputPortIdentifier } from '../../../application/ports/UserPersistenceOutputPort.js';
import { UserSelfServiceInputPort } from '../../../application/ports/UserSelfServiceInputPort.js';
import { EmailLinkTokenGenerator } from '../../../application/services/EmailLinkTokenGenerator.js';
import { IdTokenClaimsReader } from '../../../application/services/IdTokenClaimsReader.js';
import { UserFindQueryValidator } from '../../../application/services/UserFindQueryValidator.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { UserEventCqrsAdapter } from '../../cqrs/adapters/UserEventCqrsAdapter.js';
import { OAuthProviderHttpClient } from '../../http/services/OAuthProviderHttpClient.js';
import { OAuthIdTokenJoseAdapter } from '../../jose/adapters/OAuthIdTokenJoseAdapter.js';
import { PasswordHasherNodeAdapter } from '../../node/adapters/PasswordHasherNodeAdapter.js';
import { PasswordCredentialPersistencePrismaAdapter } from '../../prisma/adapters/PasswordCredentialPersistencePrismaAdapter.js';
import { UserPersistencePrismaAdapter } from '../../prisma/adapters/UserPersistencePrismaAdapter.js';
import { OAuthNonceRedisAdapter } from '../../redis/adapters/OAuthNonceRedisAdapter.js';
import { SelfServiceAttemptRedisAdapter } from '../../redis/adapters/SelfServiceAttemptRedisAdapter.js';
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

      options.bind(DeleteManyUsersCommandHandler).toSelf().inSingletonScope();

      options.bind(LinkOAuthIdentityCommandHandler).toSelf().inSingletonScope();

      options.bind(SetUserPasswordCommandHandler).toSelf().inSingletonScope();

      options.bind(UserFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(IssueEmailVerificationCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(VerifyEmailCommandHandler).toSelf().inSingletonScope();

      options
        .bind(IssuePasswordResetCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ResetPasswordCommandHandler).toSelf().inSingletonScope();

      options.bind(ConsumeOAuthNonceCommandHandler).toSelf().inSingletonScope();

      options
        .bind(ConsumeSelfServiceAttemptCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(UserManagementInputPort).toSelf().inSingletonScope();

      options.bind(UserSelfServiceInputPort).toSelf().inSingletonScope();

      options.bind(UuidV4Generator).toSelf().inSingletonScope();

      options.bind(IdTokenClaimsReader).toSelf().inSingletonScope();

      options.bind(EmailLinkTokenGenerator).toSelf().inSingletonScope();

      options.bind(UserFindQueryValidator).toSelf().inSingletonScope();

      options.bind(EmailVerificationMailBuilder).toSelf().inSingletonScope();

      options.bind(PasswordResetMailBuilder).toSelf().inSingletonScope();

      options.bind(OAuthProviderHttpClient).toSelf().inSingletonScope();

      options.bind(OAuthProviderRedisCache).toSelf().inSingletonScope();

      options
        .bind(userPersistenceOutputPortIdentifier)
        .to(UserPersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(passwordCredentialPersistenceOutputPortIdentifier)
        .to(PasswordCredentialPersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(passwordHasherOutputPortIdentifier)
        .to(PasswordHasherNodeAdapter)
        .inSingletonScope();

      options
        .bind(oauthIdTokenOutputPortIdentifier)
        .to(OAuthIdTokenJoseAdapter)
        .inSingletonScope();

      options
        .bind(oauthNonceOutputPortIdentifier)
        .to(OAuthNonceRedisAdapter)
        .inSingletonScope();

      options
        .bind(selfServiceAttemptOutputPortIdentifier)
        .to(SelfServiceAttemptRedisAdapter)
        .inSingletonScope();

      options
        .bind(userEventOutputPortIdentifier)
        .to(UserEventCqrsAdapter)
        .inSingletonScope();
    });
  }
}
