import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { StoreManagerManagementInputPort } from '@pimiento/backend-store-application';
import { Container } from 'inversify';

import { StoreManagerGrpcService } from '../../grpc/services/StoreManagerGrpcService.js';
import { StoreManagerGrpcContainerModule } from './StoreManagerGrpcContainerModule.js';

describe(StoreManagerGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(StoreManagerManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as StoreManagerManagementInputPort,
          );
        container.load(new StoreManagerGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind StoreManagerGrpcService as a singleton', () => {
        const firstBinding: StoreManagerGrpcService = container.get(
          StoreManagerGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(StoreManagerGrpcService);
        expect(container.get(StoreManagerGrpcService)).toBe(firstBinding);
      });
    });
  });
});
