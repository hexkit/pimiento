import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import {
  UserManagementInputPort,
  UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { UserGrpcErrorFilter } from '../../grpc/filters/UserGrpcErrorFilter.js';
import { UserGrpcService } from '../../grpc/services/UserGrpcService.js';
import { UserSelfServiceGrpcService } from '../../grpc/services/UserSelfServiceGrpcService.js';
import { UserGrpcContainerModule } from './UserGrpcContainerModule.js';

describe(UserGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(UserManagementInputPort)
          .toConstantValue(Symbol() as unknown as UserManagementInputPort);
        container
          .bind(UserSelfServiceInputPort)
          .toConstantValue(Symbol() as unknown as UserSelfServiceInputPort);
        container.load(new UserGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind UserGrpcErrorFilter as a singleton', () => {
        const firstBinding: UserGrpcErrorFilter =
          container.get(UserGrpcErrorFilter);

        expect(firstBinding).toBeInstanceOf(UserGrpcErrorFilter);
        expect(container.get(UserGrpcErrorFilter)).toBe(firstBinding);
      });

      it('should bind UserGrpcService as a singleton', () => {
        const firstBinding: UserGrpcService = container.get(UserGrpcService);

        expect(firstBinding).toBeInstanceOf(UserGrpcService);
        expect(container.get(UserGrpcService)).toBe(firstBinding);
      });

      it('should bind UserSelfServiceGrpcService as a singleton', () => {
        const firstBinding: UserSelfServiceGrpcService = container.get(
          UserSelfServiceGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(UserSelfServiceGrpcService);
        expect(container.get(UserSelfServiceGrpcService)).toBe(firstBinding);
      });
    });
  });
});
