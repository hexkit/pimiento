import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { AccessTokenInputPort } from '@pimiento/backend-auth-application';
import { Container } from 'inversify';

import { AccessTokenGrpcService } from '../../grpc/services/AccessTokenGrpcService.js';
import { AccessTokenGrpcContainerModule } from './AccessTokenGrpcContainerModule.js';

describe(AccessTokenGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(AccessTokenInputPort)
          .toConstantValue(Symbol() as unknown as AccessTokenInputPort);
        container.load(new AccessTokenGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind AccessTokenGrpcService as a singleton', () => {
        const firstBinding: AccessTokenGrpcService = container.get(
          AccessTokenGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(AccessTokenGrpcService);
        expect(container.get(AccessTokenGrpcService)).toBe(firstBinding);
      });
    });
  });
});
