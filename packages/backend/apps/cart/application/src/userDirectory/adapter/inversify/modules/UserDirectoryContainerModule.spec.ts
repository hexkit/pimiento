import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import { UserServiceClient } from '@pimiento/backend-auth-user-grpc';
import { Container } from 'inversify';

import {
  type UserEntityRefPersistenceOutputPort,
  userEntityRefPersistenceOutputPortIdentifier,
} from '../../../../userEntityRefs/application/ports/UserEntityRefPersistenceOutputPort.js';
import {
  type UserDirectoryOutputPort,
  userDirectoryOutputPortIdentifier,
} from '../../../application/ports/UserDirectoryOutputPort.js';
import { UserDirectoryEnvironmentService } from '../../../application/services/UserDirectoryEnvironmentService.js';
import { UserReferenceResolver } from '../../../application/services/UserReferenceResolver.js';
import { UserDirectoryGrpcAdapter } from '../../grpc/adapters/UserDirectoryGrpcAdapter.js';
import { UserDirectoryContainerModule } from './UserDirectoryContainerModule.js';

describe(UserDirectoryContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: () => ({
            PIMIENTO_CART_AUTH_GRPC_ADDRESS: 'localhost:50054',
          }),
        });
        container
          .bind(userEntityRefPersistenceOutputPortIdentifier)
          .toConstantValue(
            Symbol() as unknown as UserEntityRefPersistenceOutputPort,
          );
        container.load(new UserDirectoryContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind UserDirectoryEnvironmentService as a singleton', () => {
        const firstBinding: UserDirectoryEnvironmentService = container.get(
          UserDirectoryEnvironmentService,
        );

        expect(firstBinding).toBeInstanceOf(UserDirectoryEnvironmentService);
        expect(container.get(UserDirectoryEnvironmentService)).toBe(
          firstBinding,
        );
      });

      it('should bind UserReferenceResolver as a singleton', () => {
        const firstBinding: UserReferenceResolver = container.get(
          UserReferenceResolver,
        );

        expect(firstBinding).toBeInstanceOf(UserReferenceResolver);
        expect(container.get(UserReferenceResolver)).toBe(firstBinding);
      });

      it('should bind a UserServiceClient as a singleton', () => {
        const firstBinding: UserServiceClient =
          container.get(UserServiceClient);

        expect(firstBinding).toBeInstanceOf(UserServiceClient);
        expect(container.get(UserServiceClient)).toBe(firstBinding);
      });

      it('should bind userDirectoryOutputPortIdentifier to the gRPC adapter as a singleton', () => {
        const firstBinding: UserDirectoryOutputPort = container.get(
          userDirectoryOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(UserDirectoryGrpcAdapter);
        expect(container.get(userDirectoryOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });
});
